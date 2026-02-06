import type { Status } from '../backend';

export function getStatusColor(status: Status): string {
  switch (status) {
    case 'upcoming':
      return 'bg-blue-500/20 text-blue-400 border-blue-500/50';
    case 'live':
      return 'bg-green-500/20 text-green-400 border-green-500/50';
    case 'completed':
      return 'bg-gray-500/20 text-gray-400 border-gray-500/50';
    case 'cancelled':
      return 'bg-red-500/20 text-red-400 border-red-500/50';
    default:
      return '';
  }
}

export function getStatusLabel(status: Status): string {
  switch (status) {
    case 'upcoming':
      return 'Upcoming';
    case 'live':
      return 'Live';
    case 'completed':
      return 'Completed';
    case 'cancelled':
      return 'Cancelled';
    default:
      return status;
  }
}
