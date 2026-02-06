import Map "mo:core/Map";
import Nat "mo:core/Nat";
import Set "mo:core/Set";
import Text "mo:core/Text";
import Array "mo:core/Array";
import Int "mo:core/Int";
import Time "mo:core/Time";
import Iter "mo:core/Iter";
import Blob "mo:core/Blob";
import Order "mo:core/Order";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import MixinStorage "blob-storage/Mixin";
import Storage "blob-storage/Storage";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

actor {
  // ===== TYPES =====
  public type Status = { #upcoming; #live; #completed; #cancelled };
  public type PaymentStatus = { #pending; #verified; #rejected };

  // Extended role system mapping to access-control roles
  // Main Admin & Co-Admin -> #admin
  // VIP & User -> #user
  // Anonymous -> #guest
  public type ExtendedRole = { #mainAdmin; #coAdmin; #vip; #user };

  public type UserProfile = {
    name : Text;
    extendedRole : ?ExtendedRole;
    isActive : Bool;
    createdAt : Int;
  };

  public type Tournament = {
    id : Nat;
    name : Text;
    game : Text;
    description : Text;
    entryFee : Nat;
    vipEntryFee : Nat;
    maxPlayers : Nat;
    prizePool : Text;
    matchTime : Text;
    roomID : ?Text;
    roomPassword : ?Text;
    status : Status;
    thumbnail : ?Storage.ExternalBlob;
    creator : Principal;
    createdAt : Int;
  };

  public type TournamentSafeView = {
    id : Nat;
    name : Text;
    game : Text;
    description : Text;
    entryFee : Nat;
    vipEntryFee : Nat;
    maxPlayers : Nat;
    prizePool : Text;
    matchTime : Text;
    status : Status;
    thumbnail : ?Storage.ExternalBlob;
    creator : Principal;
    createdAt : Int;
  };

  public type TournamentWithCredentials = {
    id : Nat;
    name : Text;
    game : Text;
    description : Text;
    entryFee : Nat;
    vipEntryFee : Nat;
    maxPlayers : Nat;
    prizePool : Text;
    matchTime : Text;
    roomID : ?Text;
    roomPassword : ?Text;
    status : Status;
    thumbnail : ?Storage.ExternalBlob;
    creator : Principal;
    createdAt : Int;
  };

  public type TournamentEntry = {
    id : Nat;
    tournamentID : Nat;
    participant : Principal;
    paymentProof : ?Storage.ExternalBlob;
    paymentStatus : PaymentStatus;
    expectedAmount : Nat;
    joinedAt : Int;
    reviewedBy : ?Principal;
    reviewedAt : ?Int;
  };

  public type AuditLogEntry = {
    id : Nat;
    timestamp : Int;
    principal : Principal;
    action : Text;
    details : Text;
  };

  module AuditLogEntry {
    public func compareByTimestamp(a : AuditLogEntry, b : AuditLogEntry) : Order.Order {
      Int.compare(a.timestamp, b.timestamp);
    };
  };

  public type PortalType = { #admin; #user; #vip };

  public type AppSettings = {
    announcementBanner : Text;
    upiID : Text;
    socialLinks : [(Text, Text)];
    adminPortalPasswordHash : Text;
    userPortalPasswordHash : Text;
    vipPortalPasswordHash : Text;
  };

  // ===== PERSISTENT STORAGE =====
  let tournaments = Map.empty<Nat, Tournament>();
  let entries = Map.empty<Nat, TournamentEntry>();
  let verifiedParticipants = Map.empty<Nat, Set.Set<Principal>>();
  let userProfiles = Map.empty<Principal, UserProfile>();
  let auditLog = Map.empty<Nat, AuditLogEntry>();

  var nextTournamentID : Nat = 1;
  var nextEntryID : Nat = 1;
  var nextAuditID : Nat = 1;

  var appSettings : AppSettings = {
    announcementBanner = "";
    upiID = "";
    socialLinks = [];
    adminPortalPasswordHash = "";
    userPortalPasswordHash = "";
    vipPortalPasswordHash = "";
  };

  // Access control setup
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);
  include MixinStorage();

  // ===== HELPER FUNCTIONS =====

  func isVIP(caller : Principal) : Bool {
    switch (userProfiles.get(caller)) {
      case (?profile) {
        switch (profile.extendedRole) {
          case (?#vip) { profile.isActive };
          case (_) { false };
        };
      };
      case (null) { false };
    };
  };

  func isMainAdmin(caller : Principal) : Bool {
    switch (userProfiles.get(caller)) {
      case (?profile) {
        switch (profile.extendedRole) {
          case (?#mainAdmin) { profile.isActive };
          case (_) { false };
        };
      };
      case (null) { false };
    };
  };

  func isCoAdmin(caller : Principal) : Bool {
    switch (userProfiles.get(caller)) {
      case (?profile) {
        switch (profile.extendedRole) {
          case (?#coAdmin) { profile.isActive };
          case (_) { false };
        };
      };
      case (null) { false };
    };
  };

  func isAdminRole(caller : Principal) : Bool {
    isMainAdmin(caller) or isCoAdmin(caller)
  };

  func isParticipantVerified(tournamentID : Nat, participant : Principal) : Bool {
    switch (verifiedParticipants.get(tournamentID)) {
      case (?participants) { participants.contains(participant) };
      case (null) { false };
    };
  };

  func addAuditLog(principal : Principal, action : Text, details : Text) {
    let entry : AuditLogEntry = {
      id = nextAuditID;
      timestamp = Time.now();
      principal = principal;
      action = action;
      details = details;
    };
    auditLog.add(nextAuditID, entry);
    nextAuditID += 1;
  };

  func simpleHash(text : Text) : Text {
    // Simple hash for demonstration - in production use proper cryptographic hash
    let bytes = text.encodeUtf8();
    bytes.hash().toText();
  };

  // ===== USER PROFILE MANAGEMENT =====

  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can view profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile or must be admin");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can save profiles");
    };

    // Users cannot change their own role or active status
    let existingProfile = userProfiles.get(caller);
    let finalProfile = switch (existingProfile) {
      case (?existing) {
        {
          name = profile.name;
          extendedRole = existing.extendedRole;
          isActive = existing.isActive;
          createdAt = existing.createdAt;
        };
      };
      case (null) {
        {
          name = profile.name;
          extendedRole = ?#user;
          isActive = true;
          createdAt = Time.now();
        };
      };
    };

    userProfiles.add(caller, finalProfile);
  };

  // ===== TOURNAMENT MANAGEMENT =====

  public shared ({ caller }) func createTournament(
    name : Text,
    game : Text,
    description : Text,
    entryFee : Nat,
    vipEntryFee : Nat,
    maxPlayers : Nat,
    prizePool : Text,
    matchTime : Text,
    roomID : ?Text,
    roomPassword : ?Text,
    status : Status,
    thumbnail : ?Storage.ExternalBlob,
  ) : async Nat {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can create tournaments");
    };

    if (not isAdminRole(caller)) {
      Runtime.trap("Unauthorized: Only Main Admin or Co-Admin can create tournaments");
    };

    let tournament : Tournament = {
      id = nextTournamentID;
      name = name;
      game = game;
      description = description;
      entryFee = entryFee;
      vipEntryFee = vipEntryFee;
      maxPlayers = maxPlayers;
      prizePool = prizePool;
      matchTime = matchTime;
      roomID = roomID;
      roomPassword = roomPassword;
      status = status;
      thumbnail = thumbnail;
      creator = caller;
      createdAt = Time.now();
    };

    tournaments.add(nextTournamentID, tournament);
    verifiedParticipants.add(nextTournamentID, Set.empty<Principal>());

    addAuditLog(caller, "CREATE_TOURNAMENT", "Created tournament: " # name);

    let id = nextTournamentID;
    nextTournamentID += 1;
    id;
  };

  public shared ({ caller }) func updateTournament(
    id : Nat,
    name : Text,
    game : Text,
    description : Text,
    entryFee : Nat,
    vipEntryFee : Nat,
    maxPlayers : Nat,
    prizePool : Text,
    matchTime : Text,
    roomID : ?Text,
    roomPassword : ?Text,
    status : Status,
    thumbnail : ?Storage.ExternalBlob,
  ) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can update tournaments");
    };

    if (not isAdminRole(caller)) {
      Runtime.trap("Unauthorized: Only Main Admin or Co-Admin can update tournaments");
    };

    switch (tournaments.get(id)) {
      case (null) {
        Runtime.trap("Tournament not found");
      };
      case (?existing) {
        let updated : Tournament = {
          id = id;
          name = name;
          game = game;
          description = description;
          entryFee = entryFee;
          vipEntryFee = vipEntryFee;
          maxPlayers = maxPlayers;
          prizePool = prizePool;
          matchTime = matchTime;
          roomID = roomID;
          roomPassword = roomPassword;
          status = status;
          thumbnail = thumbnail;
          creator = existing.creator;
          createdAt = existing.createdAt;
        };
        tournaments.add(id, updated);
        addAuditLog(caller, "UPDATE_TOURNAMENT", "Updated tournament ID: " # id.toText());
      };
    };
  };

  public shared ({ caller }) func deleteTournament(id : Nat) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can delete tournaments");
    };

    if (not isAdminRole(caller)) {
      Runtime.trap("Unauthorized: Only Main Admin or Co-Admin can delete tournaments");
    };

    switch (tournaments.get(id)) {
      case (null) {
        Runtime.trap("Tournament not found");
      };
      case (?_) {
        tournaments.remove(id);
        verifiedParticipants.remove(id);
        addAuditLog(caller, "DELETE_TOURNAMENT", "Deleted tournament ID: " # id.toText());
      };
    };
  };

  public query func listTournaments() : async [TournamentSafeView] {
    // Public read access - no authentication required
    tournaments.values().toArray().map(
      func(t : Tournament) : TournamentSafeView {
        {
          id = t.id;
          name = t.name;
          game = t.game;
          description = t.description;
          entryFee = t.entryFee;
          vipEntryFee = t.vipEntryFee;
          maxPlayers = t.maxPlayers;
          prizePool = t.prizePool;
          matchTime = t.matchTime;
          status = t.status;
          thumbnail = t.thumbnail;
          creator = t.creator;
          createdAt = t.createdAt;
        };
      }
    );
  };

  public query func getTournamentDetails(id : Nat) : async ?TournamentSafeView {
    // Public read access - no authentication required
    switch (tournaments.get(id)) {
      case (null) { null };
      case (?t) {
        ?{
          id = t.id;
          name = t.name;
          game = t.game;
          description = t.description;
          entryFee = t.entryFee;
          vipEntryFee = t.vipEntryFee;
          maxPlayers = t.maxPlayers;
          prizePool = t.prizePool;
          matchTime = t.matchTime;
          status = t.status;
          thumbnail = t.thumbnail;
          creator = t.creator;
          createdAt = t.createdAt;
        };
      };
    };
  };

  public query ({ caller }) func getTournamentWithCredentials(id : Nat) : async ?TournamentWithCredentials {
    // Only admins or verified participants can see credentials
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Must be authenticated to view tournament credentials");
    };

    switch (tournaments.get(id)) {
      case (null) { null };
      case (?t) {
        let isAdmin = isAdminRole(caller);
        let isVerified = isParticipantVerified(id, caller);

        if (not (isAdmin or isVerified)) {
          Runtime.trap("Unauthorized: Only admins or verified participants can view room credentials");
        };

        ?{
          id = t.id;
          name = t.name;
          game = t.game;
          description = t.description;
          entryFee = t.entryFee;
          vipEntryFee = t.vipEntryFee;
          maxPlayers = t.maxPlayers;
          prizePool = t.prizePool;
          matchTime = t.matchTime;
          roomID = t.roomID;
          roomPassword = t.roomPassword;
          status = t.status;
          thumbnail = t.thumbnail;
          creator = t.creator;
          createdAt = t.createdAt;
        };
      };
    };
  };

  // ===== TOURNAMENT ENTRY MANAGEMENT =====

  public shared ({ caller }) func joinTournament(tournamentID : Nat) : async Nat {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only authenticated users can join tournaments");
    };

    switch (tournaments.get(tournamentID)) {
      case (null) {
        Runtime.trap("Tournament not found");
      };
      case (?tournament) {
        // Check if already joined
        for (entry in entries.values()) {
          if (entry.tournamentID == tournamentID and entry.participant == caller) {
            Runtime.trap("Already joined this tournament");
          };
        };

        let vipUser = isVIP(caller);
        let expectedAmount = if (vipUser) { tournament.vipEntryFee } else { tournament.entryFee };

        let entry : TournamentEntry = {
          id = nextEntryID;
          tournamentID = tournamentID;
          participant = caller;
          paymentProof = null;
          paymentStatus = #pending;
          expectedAmount = expectedAmount;
          joinedAt = Time.now();
          reviewedBy = null;
          reviewedAt = null;
        };

        entries.add(nextEntryID, entry);
        let id = nextEntryID;
        nextEntryID += 1;
        id;
      };
    };
  };

  public shared ({ caller }) func submitPaymentProof(entryID : Nat, paymentProof : Storage.ExternalBlob) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only authenticated users can submit payment proof");
    };

    switch (entries.get(entryID)) {
      case (null) {
        Runtime.trap("Entry not found");
      };
      case (?entry) {
        if (entry.participant != caller) {
          Runtime.trap("Unauthorized: Can only submit payment proof for your own entry");
        };

        let updated : TournamentEntry = {
          id = entry.id;
          tournamentID = entry.tournamentID;
          participant = entry.participant;
          paymentProof = ?paymentProof;
          paymentStatus = #pending;
          expectedAmount = entry.expectedAmount;
          joinedAt = entry.joinedAt;
          reviewedBy = entry.reviewedBy;
          reviewedAt = entry.reviewedAt;
        };

        entries.add(entryID, updated);
      };
    };
  };

  public query ({ caller }) func getMyEntries() : async [TournamentEntry] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only authenticated users can view their entries");
    };

    entries.values().toArray().filter(
      func(e : TournamentEntry) : Bool {
        e.participant == caller;
      }
    );
  };

  public query ({ caller }) func getEntryStatus(entryID : Nat) : async ?PaymentStatus {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only authenticated users can check entry status");
    };

    switch (entries.get(entryID)) {
      case (null) { null };
      case (?entry) {
        if (entry.participant != caller and not isAdminRole(caller)) {
          Runtime.trap("Unauthorized: Can only check your own entry status");
        };
        ?entry.paymentStatus;
      };
    };
  };

  // ===== ADMIN VERIFICATION PANEL =====

  public query ({ caller }) func getPendingEntries() : async [TournamentEntry] {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can view pending entries");
    };

    if (not isAdminRole(caller)) {
      Runtime.trap("Unauthorized: Only Main Admin or Co-Admin can view pending entries");
    };

    addAuditLog(caller, "VIEW_PENDING_ENTRIES", "Viewed pending payment entries");

    entries.values().toArray().filter(
      func(e : TournamentEntry) : Bool {
        switch (e.paymentStatus) {
          case (#pending) { true };
          case (_) { false };
        };
      }
    );
  };

  public shared ({ caller }) func approvePayment(entryID : Nat) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can approve payments");
    };

    if (not isAdminRole(caller)) {
      Runtime.trap("Unauthorized: Only Main Admin or Co-Admin can approve payments");
    };

    switch (entries.get(entryID)) {
      case (null) {
        Runtime.trap("Entry not found");
      };
      case (?entry) {
        let updated : TournamentEntry = {
          id = entry.id;
          tournamentID = entry.tournamentID;
          participant = entry.participant;
          paymentProof = entry.paymentProof;
          paymentStatus = #verified;
          expectedAmount = entry.expectedAmount;
          joinedAt = entry.joinedAt;
          reviewedBy = ?caller;
          reviewedAt = ?Time.now();
        };

        entries.add(entryID, updated);

        // Add to verified participants
        switch (verifiedParticipants.get(entry.tournamentID)) {
          case (null) {
            let newSet = Set.empty<Principal>();
            newSet.add(entry.participant);
            verifiedParticipants.add(entry.tournamentID, newSet);
          };
          case (?participants) {
            participants.add(entry.participant);
          };
        };

        addAuditLog(caller, "APPROVE_PAYMENT", "Approved payment for entry ID: " # entryID.toText());
      };
    };
  };

  public shared ({ caller }) func rejectPayment(entryID : Nat) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can reject payments");
    };

    if (not isAdminRole(caller)) {
      Runtime.trap("Unauthorized: Only Main Admin or Co-Admin can reject payments");
    };

    switch (entries.get(entryID)) {
      case (null) {
        Runtime.trap("Entry not found");
      };
      case (?entry) {
        let updated : TournamentEntry = {
          id = entry.id;
          tournamentID = entry.tournamentID;
          participant = entry.participant;
          paymentProof = entry.paymentProof;
          paymentStatus = #rejected;
          expectedAmount = entry.expectedAmount;
          joinedAt = entry.joinedAt;
          reviewedBy = ?caller;
          reviewedAt = ?Time.now();
        };

        entries.add(entryID, updated);
        addAuditLog(caller, "REJECT_PAYMENT", "Rejected payment for entry ID: " # entryID.toText());
      };
    };
  };

  // ===== USER MANAGEMENT =====

  public shared ({ caller }) func assignUserRole(user : Principal, role : ExtendedRole) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can assign roles");
    };

    if (not isMainAdmin(caller)) {
      Runtime.trap("Unauthorized: Only Main Admin can assign roles");
    };

    let profile = switch (userProfiles.get(user)) {
      case (?existing) {
        {
          name = existing.name;
          extendedRole = ?role;
          isActive = existing.isActive;
          createdAt = existing.createdAt;
        };
      };
      case (null) {
        {
          name = "";
          extendedRole = ?role;
          isActive = true;
          createdAt = Time.now();
        };
      };
    };

    userProfiles.add(user, profile);

    // Sync with access control system
    switch (role) {
      case (#mainAdmin or #coAdmin) {
        AccessControl.assignRole(accessControlState, caller, user, #admin);
      };
      case (#vip or #user) {
        AccessControl.assignRole(accessControlState, caller, user, #user);
      };
    };

    addAuditLog(caller, "ASSIGN_ROLE", "Assigned role to user: " # user.toText());
  };

  public shared ({ caller }) func toggleUserActiveStatus(user : Principal) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can toggle user status");
    };

    if (not isMainAdmin(caller)) {
      Runtime.trap("Unauthorized: Only Main Admin can toggle user status");
    };

    switch (userProfiles.get(user)) {
      case (null) {
        Runtime.trap("User profile not found");
      };
      case (?profile) {
        let updated = {
          name = profile.name;
          extendedRole = profile.extendedRole;
          isActive = not profile.isActive;
          createdAt = profile.createdAt;
        };
        userProfiles.add(user, updated);
        addAuditLog(caller, "TOGGLE_USER_STATUS", "Toggled active status for user: " # user.toText());
      };
    };
  };

  public query ({ caller }) func listAllUsers() : async [(Principal, UserProfile)] {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can list users");
    };

    if (not isAdminRole(caller)) {
      Runtime.trap("Unauthorized: Only Main Admin or Co-Admin can list users");
    };

    userProfiles.entries().toArray();
  };

  // ===== SETTINGS MANAGEMENT =====

  public shared ({ caller }) func updateSettings(settings : AppSettings) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can update settings");
    };

    if (not isMainAdmin(caller)) {
      Runtime.trap("Unauthorized: Only Main Admin can update settings");
    };

    appSettings := settings;
    addAuditLog(caller, "UPDATE_SETTINGS", "Updated application settings");
  };

  public query ({ caller }) func getSettings() : async AppSettings {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can view settings");
    };

    if (not isAdminRole(caller)) {
      Runtime.trap("Unauthorized: Only Main Admin or Co-Admin can view settings");
    };

    appSettings;
  };

  public query func getPublicSettings() : async {
    announcementBanner : Text;
    socialLinks : [(Text, Text)];
  } {
    // Public access to non-sensitive settings
    {
      announcementBanner = appSettings.announcementBanner;
      socialLinks = appSettings.socialLinks;
    };
  };

  // ===== PORTAL SYSTEM =====

  public shared ({ caller }) func verifyPortalPassword(portalType : PortalType, password : Text) : async Bool {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Must be authenticated to access portals");
    };

    let passwordHash = simpleHash(password);

    let expectedHash = switch (portalType) {
      case (#admin) { appSettings.adminPortalPasswordHash };
      case (#user) { appSettings.userPortalPasswordHash };
      case (#vip) { appSettings.vipPortalPasswordHash };
    };

    if (passwordHash != expectedHash) {
      return false;
    };

    // Verify role requirement
    let hasRole = switch (portalType) {
      case (#admin) { isAdminRole(caller) };
      case (#user) { AccessControl.hasPermission(accessControlState, caller, #user) };
      case (#vip) { isVIP(caller) };
    };

    if (not hasRole) {
      Runtime.trap("Unauthorized: Insufficient role for this portal");
    };

    addAuditLog(caller, "PORTAL_ACCESS", "Accessed portal: " # debug_show(portalType));
    true;
  };

  public shared ({ caller }) func setPortalPassword(portalType : PortalType, password : Text) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can set portal passwords");
    };

    if (not isMainAdmin(caller)) {
      Runtime.trap("Unauthorized: Only Main Admin can set portal passwords");
    };

    let passwordHash = simpleHash(password);

    appSettings := switch (portalType) {
      case (#admin) {
        {
          announcementBanner = appSettings.announcementBanner;
          upiID = appSettings.upiID;
          socialLinks = appSettings.socialLinks;
          adminPortalPasswordHash = passwordHash;
          userPortalPasswordHash = appSettings.userPortalPasswordHash;
          vipPortalPasswordHash = appSettings.vipPortalPasswordHash;
        };
      };
      case (#user) {
        {
          announcementBanner = appSettings.announcementBanner;
          upiID = appSettings.upiID;
          socialLinks = appSettings.socialLinks;
          adminPortalPasswordHash = appSettings.adminPortalPasswordHash;
          userPortalPasswordHash = passwordHash;
          vipPortalPasswordHash = appSettings.vipPortalPasswordHash;
        };
      };
      case (#vip) {
        {
          announcementBanner = appSettings.announcementBanner;
          upiID = appSettings.upiID;
          socialLinks = appSettings.socialLinks;
          adminPortalPasswordHash = appSettings.adminPortalPasswordHash;
          userPortalPasswordHash = appSettings.userPortalPasswordHash;
          vipPortalPasswordHash = passwordHash;
        };
      };
    };

    addAuditLog(caller, "SET_PORTAL_PASSWORD", "Set password for portal: " # debug_show(portalType));
  };

  // ===== AUDIT LOG =====

  public query ({ caller }) func getAuditLog(limit : Nat) : async [AuditLogEntry] {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can view audit log");
    };

    if (not isAdminRole(caller)) {
      Runtime.trap("Unauthorized: Only Main Admin or Co-Admin can view audit log");
    };

    let allEntries = auditLog.values().toArray();
    let sorted = allEntries.sort(AuditLogEntry.compareByTimestamp);

    let takeLimit = if (limit > sorted.size()) { sorted.size() } else { limit };
    Array.tabulate<AuditLogEntry>(takeLimit, func(i) { sorted[i] });
  };
};
