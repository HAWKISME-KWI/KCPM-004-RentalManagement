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
 const root='/api/v1/rental-requests';
 const landlord=await login('PRE-01 Login LANDLORD',required('landlordEmail'),required('landlordPassword'));
 const other=await login('PRE-02 Login TENANT 02',required('tenant02Email'),required('tenant02Password'));
 await call('PRE-03 Kiểm tra không có SUBMITTED','GET',root+'/my',other,undefined,200,d=>assert.ok(!JSON.stringify(d).includes('SUBMITTED'),'Tenant02 còn yêu cầu SUBMITTED'));
 const body=e.rentalBody?JSON.parse(e.rentalBody):{roomId:required('spareRoomId'),moveInDate:required('moveInDate'),leaseTermMonths:12,occupantsCount:2,note:'Muốn thuê dài hạn, thanh toán chuyển khoản.'};
 let tenant=await login('REQ-001 Login chưa KYC','dkhoa201106+tc01@gmail.com',required('unverifiedTenantPassword'));
 const create=(n,t,b,s,c)=>call(n,'POST',root,t,b,s,c);
 await create('REQ-002 KYC',tenant,body,403,d=>contains(d,'TENANT_KYC_REQUIRED'));
 tenant=await login('REQ-003 Login TENANT gốc',required('tenantEmail'),required('tenantPassword'));
 await create('REQ-004 Hóa đơn chưa trả',tenant,body,400,d=>contains(d,'UNPAID_INVOICES_EXIST'));
 await create('REQ-005 Ngày quá khứ',other,{...body,moveInDate:'2026-12-01'},400);
 await create('REQ-006 Ngày quá xa',other,{...body,moveInDate:'2028-01-01'},400);
 await create('REQ-007 Thời hạn 0',other,{...body,leaseTermMonths:0},400);
 await create('REQ-008 Thời hạn 121',other,{...body,leaseTermMonths:121},400);
 let current=id(await create('REQ-009 Tạo yêu cầu',other,body,201));
 await create('REQ-010 Trùng yêu cầu',other,body,409);
 const patch=(n,t,status,s,c)=>call(n,'PATCH',root+'/'+encodeURIComponent(current)+'/status',t,{status},s,c);
 await patch('REQ-011 Người ngoài hủy',tenant,'CANCELLED',403);
 await patch('REQ-012 Chủ yêu cầu hủy',other,'CANCELLED',200);
 current=id(await create('REQ-013 Tạo lại',other,body,201));
 await patch('REQ-014 Landlord từ chối',landlord,'REJECTED',200);
 await patch('REQ-015 Hủy sau xử lý',other,'CANCELLED',400,d=>contains(d,'Yêu cầu đã được xử lý'));
 await patch('REQ-016 Status SUBMITTED không hợp lệ',landlord,'SUBMITTED',400,d=>contains(d,'status'));
 current=id(await create('REQ-017 Tạo yêu cầu cuối',other,body,201));
 await call('REQ-018 Danh sách','GET',root+'/my',other,undefined,200);
});
