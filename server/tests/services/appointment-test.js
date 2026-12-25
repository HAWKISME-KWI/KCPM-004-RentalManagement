// Node.js >= 18. Chạy trên DB dev: có tạo và thay đổi dữ liệu thật.
const assert = require('node:assert/strict');
const e = process.env;
function required(k) { if (!e[k]) throw Error('Thiếu biến môi trường: '+k); return e[k]; }
const base = required('baseUrl').replace(/\/$/, '');
let passed=0, failed=0;
async function call(name, method, path, token, body, status, check) {
  try {
    const r=await fetch(base+path,{method,headers:{'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},...(body===undefined?{}:{body:JSON.stringify(body)})});
    const raw=await r.text(); let data; try {data=JSON.parse(raw)} catch {data=raw}
    assert.equal(r.status,status, 'HTTP '+r.status+' (mong đợi '+status+')');
    if(check) check(data);
    console.log('PASS',name,r.status); passed++; return data;
  } catch(err) {failed++; console.error('FAIL',name,err.message); throw err;}
}
function contains(data,value){assert.ok(JSON.stringify(data).includes(value),'Không tìm thấy '+value);}
function id(data){const v=data?.data?.id; assert.ok(v,'Không tìm thấy data.id; kiểm tra response API');return v;}
function token(data){const v=data?.data?.accessToken;assert.ok(v,'Không tìm thấy data.accessToken');return v;}
async function login(name,email,password){return token(await call(name,'POST','/api/v1/auth/login',null,{email,password},200));}
function run(fn){fn().catch(err=>{console.error('Dừng để tránh thay đổi DB ngoài dự kiến:',err.message);process.exitCode=1;}).finally(()=>console.log({passed,failed}));}
run(async()=>{
 const tenant=required('tenantToken'), landlord=required('landlordToken'), other=required('tenant02Token');
 const root='/api/v1/appointments';
 // Body mặc định lấy từ bản tổng hợp trước; có thể thay bằng JSON chính xác từ Postman.
 const body=e.appointmentBody?JSON.parse(e.appointmentBody):{roomId:required('spareRoomId'),appointmentTime:required('appointmentTime'),note:'Muốn xem phòng vào cuối tuần.'};
 const create=(n,b,s,t=tenant,c)=>call(n,'POST',root,t,b,s,c);
 let current=id(await create('APPT-001 Tạo lịch',body,201,tenant,d=>contains(d,'PENDING')));
 await create('APPT-002 Hẹn dưới 1 giờ',{...body,appointmentTime:new Date().toISOString()},400,tenant,d=>contains(d,'appointmentTime'));
 await create('APPT-003 Hẹn quá hạn',{...body,appointmentTime:'2028-01-01T03:00:00.000Z'},400);
 const {roomId,...missing}=body;
 await create('APPT-004 Thiếu roomId',missing,400,tenant,d=>contains(d,'roomId'));
 await call('APPT-005 Danh sách','GET',root+'/my',tenant,undefined,200);
 const patch=(n,t,status,s)=>call(n,'PATCH',root+'/'+encodeURIComponent(current)+'/status',t,{status},s);
 await patch('APPT-006 Tenant xác nhận',tenant,'CONFIRMED',403);
 await patch('APPT-007 PENDING sang COMPLETED',landlord,'COMPLETED',400);
 await patch('APPT-008 Xác nhận',landlord,'CONFIRMED',200);
 await patch('APPT-009 Hoàn thành',landlord,'COMPLETED',200);
 current=id(await create('APPT-010 Tạo lịch mới',body,201));
 await patch('APPT-011 Tenant hủy',tenant,'CANCELLED',200);
 await patch('APPT-012 Xác nhận lịch đã hủy',landlord,'CONFIRMED',400);
 await patch('APPT-013 Người ngoài hủy',other,'CANCELLED',403);
 await create('APPT-014 Landlord tạo lịch',body,403,landlord);
});
