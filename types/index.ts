export type RoomStatus =
  | "occupied"
  | "checked_out"
  | "cleaning"
  | "ready"
  | "maintenance"
  | "out_of_order";

export type TaskType = "housekeeping" | "maintenance";

export type TaskPriority = "low" | "normal" | "high" | "urgent";

export type TaskStatus = "open" | "in_progress" | "done";

export type PaymentMethod = "card" | "cash" | "check" | "ach" | "other";
export type PaymentStatus = "pending" | "completed" | "refunded" | "failed";

export interface Room {
  id: string;
  number: string;
  floor: number;
  type: "Single" | "Double" | "Queen" | "King" | "Suite";
  status: RoomStatus;
  guestName?: string;
  guestEmail?: string;
  guestPhone?: string;
  guestCount?: number;
  hasPets?: boolean;
  checkIn?: string; // ISO date
  checkOut?: string; // ISO date
  nightlyRate?: number;
  totalCharged?: number;
  paymentMethod?: PaymentMethod;
  notes?: string;
  lastUpdated: string; // ISO datetime
  updatedBy?: string;
}

export interface Task {
  id: string;
  roomId: string;
  roomNumber: string;
  type: TaskType;
  title: string;
  description?: string;
  priority: TaskPriority;
  status: TaskStatus;
  assignedTo?: string;
  createdAt: string;
  updatedAt: string;
  completedAt?: string;
}

export interface Payment {
  id: string;
  roomId: string;
  roomNumber: string;
  guestName: string;
  amount: number;
  method: PaymentMethod;
  status: PaymentStatus;
  // Card details are stored masked-only — never the full PAN.
  cardBrand?: string;
  cardLast4?: string;
  cardholderName?: string;
  checkNumber?: string;
  reference?: string;
  notes?: string;
  createdAt: string;
  processedBy?: string;
}

export interface ActivityEvent {
  id: string;
  timestamp: string;
  actor: string;
  action: string;
  target: string;
  meta?: Record<string, unknown>;
}
