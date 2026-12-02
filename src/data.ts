import type { ParkingLot, ParkingSpace } from './types';
export const initialLots:ParkingLot[] = [
 {id:'lot-a',name:'市民大道立體停車場',address:'台北市中山區市民大道三段',distance:350,type:'停車塔',total:180,available:42,rate:'每小時 30 元',height:2.0,ev:true,accessible:true,hours:'24 小時',lat:25.045,lng:121.536,updated:'剛剛'},
 {id:'lot-b',name:'華山文創園區停車場',address:'台北市中正區八德路一段',distance:650,type:'平面',total:96,available:8,rate:'每小時 40 元',height:2.2,ev:true,accessible:true,hours:'08:00–22:00',lat:25.044,lng:121.529,updated:'1 分鐘前'},
 {id:'lot-c',name:'光華商場停車場',address:'台北市中正區新生北路一段',distance:900,type:'機械式',total:72,available:0,rate:'每小時 50 元',height:1.6,ev:false,accessible:false,hours:'10:00–22:00',lat:25.045,lng:121.533,updated:'2 分鐘前'},
 {id:'lot-d',name:'忠孝新生路邊停車格',address:'台北市中正區忠孝東路二段',distance:1100,type:'路邊',total:24,available:5,rate:'每小時 30 元',height:2.1,ev:false,accessible:false,hours:'依路段公告',lat:25.042,lng:121.532,updated:'3 分鐘前'}
];
const makeSpaces=():ParkingSpace[]=>{
 const result:ParkingSpace[]=[];
 for(let floor=1;floor<=3;floor++) for(let i=1;i<=24;i++){
  const n=(floor-1)*24+i;
  const status:ParkingSpace['status']=n%13===0?'disabled':n%5===0?'occupied':n%7===0?'reserved':'available';
  result.push({id:`B${floor}-${String(i).padStart(2,'0')}`,lotId:'lot-a',floor:`B${floor}`,zone:i<=12?'A區':'B區',number:`${String.fromCharCode(64+floor)}${String(i).padStart(2,'0')}`,status,width:2.5,length:5.2,height:2,ev:n%8===0,accessible:n%17===0,x:70+((i-1)%8)*65,y:65+Math.floor((i-1)/8)*72});
 }
 return result;
};
export const initialSpaces=makeSpaces();