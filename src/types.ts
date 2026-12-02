export type LotType = '平面' | '停車塔' | '機械式' | '路邊';
export type SpaceStatus = 'available' | 'reserved' | 'occupied' | 'disabled';
export interface ParkingLot {
  id:string; name:string; address:string; distance:number; type:LotType; total:number; available:number;
  rate:string; height:number; ev:boolean; accessible:boolean; hours:string; lat:number; lng:number; updated:string;
}
export interface ParkingSpace {
  id:string; lotId:string; floor:string; zone:string; number:string; status:SpaceStatus;
  width:number; length:number; height:number; ev:boolean; accessible:boolean; x:number; y:number;
}
export interface Vehicle {
  name:string; plate:string; height:number; width:number; length:number;
  electric:boolean; accessible:boolean; preferNearLift:boolean;
}
export interface ParkingRecord {
  id:string; lotName:string; spaceId:string; floor:string; zone:string; parkedAt:string; departedAt?:string;
}