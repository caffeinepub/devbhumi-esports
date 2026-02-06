import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export class ExternalBlob {
    getBytes(): Promise<Uint8Array<ArrayBuffer>>;
    getDirectURL(): string;
    static fromURL(url: string): ExternalBlob;
    static fromBytes(blob: Uint8Array<ArrayBuffer>): ExternalBlob;
    withUploadProgress(onProgress: (percentage: number) => void): ExternalBlob;
}
export interface AuditLogEntry {
    id: bigint;
    principal: Principal;
    action: string;
    timestamp: bigint;
    details: string;
}
export interface AppSettings {
    socialLinks: Array<[string, string]>;
    vipPortalPasswordHash: string;
    userPortalPasswordHash: string;
    upiID: string;
    announcementBanner: string;
    adminPortalPasswordHash: string;
}
export interface TournamentEntry {
    id: bigint;
    paymentStatus: PaymentStatus;
    joinedAt: bigint;
    reviewedAt?: bigint;
    reviewedBy?: Principal;
    paymentProof?: ExternalBlob;
    participant: Principal;
    tournamentID: bigint;
    expectedAmount: bigint;
}
export interface TournamentWithCredentials {
    id: bigint;
    matchTime: string;
    status: Status;
    creator: Principal;
    thumbnail?: ExternalBlob;
    vipEntryFee: bigint;
    game: string;
    name: string;
    createdAt: bigint;
    description: string;
    roomPassword?: string;
    entryFee: bigint;
    roomID?: string;
    maxPlayers: bigint;
    prizePool: string;
}
export interface TournamentSafeView {
    id: bigint;
    matchTime: string;
    status: Status;
    creator: Principal;
    thumbnail?: ExternalBlob;
    vipEntryFee: bigint;
    game: string;
    name: string;
    createdAt: bigint;
    description: string;
    entryFee: bigint;
    maxPlayers: bigint;
    prizePool: string;
}
export interface UserProfile {
    name: string;
    createdAt: bigint;
    isActive: boolean;
    extendedRole?: ExtendedRole;
}
export enum ExtendedRole {
    vip = "vip",
    coAdmin = "coAdmin",
    mainAdmin = "mainAdmin",
    user = "user"
}
export enum PaymentStatus {
    verified = "verified",
    pending = "pending",
    rejected = "rejected"
}
export enum PortalType {
    vip = "vip",
    admin = "admin",
    user = "user"
}
export enum Status {
    upcoming = "upcoming",
    cancelled = "cancelled",
    live = "live",
    completed = "completed"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    approvePayment(entryID: bigint): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    assignUserRole(user: Principal, role: ExtendedRole): Promise<void>;
    createTournament(name: string, game: string, description: string, entryFee: bigint, vipEntryFee: bigint, maxPlayers: bigint, prizePool: string, matchTime: string, roomID: string | null, roomPassword: string | null, status: Status, thumbnail: ExternalBlob | null): Promise<bigint>;
    deleteTournament(id: bigint): Promise<void>;
    getAuditLog(limit: bigint): Promise<Array<AuditLogEntry>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getEntryStatus(entryID: bigint): Promise<PaymentStatus | null>;
    getMyEntries(): Promise<Array<TournamentEntry>>;
    getPendingEntries(): Promise<Array<TournamentEntry>>;
    getPublicSettings(): Promise<{
        socialLinks: Array<[string, string]>;
        announcementBanner: string;
    }>;
    getSettings(): Promise<AppSettings>;
    getTournamentDetails(id: bigint): Promise<TournamentSafeView | null>;
    getTournamentWithCredentials(id: bigint): Promise<TournamentWithCredentials | null>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    joinTournament(tournamentID: bigint): Promise<bigint>;
    listAllUsers(): Promise<Array<[Principal, UserProfile]>>;
    listTournaments(): Promise<Array<TournamentSafeView>>;
    rejectPayment(entryID: bigint): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    setPortalPassword(portalType: PortalType, password: string): Promise<void>;
    submitPaymentProof(entryID: bigint, paymentProof: ExternalBlob): Promise<void>;
    toggleUserActiveStatus(user: Principal): Promise<void>;
    updateSettings(settings: AppSettings): Promise<void>;
    updateTournament(id: bigint, name: string, game: string, description: string, entryFee: bigint, vipEntryFee: bigint, maxPlayers: bigint, prizePool: string, matchTime: string, roomID: string | null, roomPassword: string | null, status: Status, thumbnail: ExternalBlob | null): Promise<void>;
    verifyPortalPassword(portalType: PortalType, password: string): Promise<boolean>;
}
