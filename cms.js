(()=>{
const $=s=>document.querySelector(s),root=$('#cms-workspace'),status=$('#cms-status');let state,draft,blocks=[],pricingSlug;
let draftGeneration=0;
const el=(tag,text)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;return e};
function field(label,value='',type='input',parent=root){const box=el('label'),control=el(type);box.append(el('span',label),control);control.value=value;parent.append(box);return control}
async function api(path,body){const r=await fetch(path,body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{});const d=await r.json();if(!r.ok)throw Error(d.error||'Không hoàn tất thao tác.');return d}
function message(t){status.textContent=t}
async function load(slug){try{state=await api('/api/admin/cms');message('Đã đăng nhập: '+state.email);$('#cms-tools').hidden=false;const selected=slug&&state.products.find(p=>p.slug===slug||p.url==='/san-pham/'+slug);if(selected)priceForm(selected);else menu('pages')}catch(e){message(e.message+' Hãy đăng nhập bằng tài khoản đã được cấp quyền trên Sites.');$('#cms-tools').hidden=true}}
function button(label,fn,parent=root){const b=el('button',label);b.type='button';b.className='btn outline small';b.onclick=()=>Promise.resolve(fn()).catch(e=>message(e.message));parent.append(b);return b}
function clearDraft(){draft=null;draftGeneration++;$('#cms-preview').hidden=true;$('#cms-publish').hidden=true}
function reset(title){root.replaceChildren(el('h2',title));pricingSlug=null;clearDraft()}
async function save(patch,path,summary='Quản trị nội dung: '+path){
 clearDraft();
 const generation=draftGeneration;
 const d=await api('/api/admin/editor/draft',{patch,summary});
 if(generation!==draftGeneration)return;
 draft=d.draft_id;
 message('Đã lưu bản nháp. Mở xem trước và kiểm tra trước khi xuất bản.');
 const preview=$('#cms-preview');
 preview.href=path+(path.includes('?')?'&':'?')+'editor_preview='+encodeURIComponent(draft);
 preview.hidden=false;
 $('#cms-publish').hidden=false;
}
function select(label,options,value='',parent=root){const s=field(label,'','select',parent);for(const [v,t] of options){const o=el('option',t);o.value=v;s.append(o)}s.value=value;return s}
async function upload(target,accept='image/png,image/jpeg,image/webp,application/pdf'){const input=el('input');input.type='file';input.accept=accept;input.onchange=async()=>{try{const f=new FormData();f.append('file',input.files[0]);const r=await fetch('/api/admin/editor/award-upload',{method:'POST',body:f});const d=await r.json();if(!r.ok)throw Error(d.error);target.value=d.url;message('Đã tải tệp. Lưu nháp và xuất bản nội dung để công bố tệp.')}catch(e){message(e.message)}};input.click()}
function menu(mode){reset(({pages:'Nội dung trang',articles:'Bài viết',products:'Sản phẩm',history:'Lịch sử xuất bản',operations:'Vận hành & bàn giao',documents:'Tài liệu thông số & Catalogue'})[mode]);
if(mode==='pages'){const choice=select('Chọn trang cần sửa',state.pages.map(p=>[p.path,p.title+' · '+p.path]));button('Mở biên tập',async()=>{const path=choice.value;const d=await api('/api/admin/cms?path='+encodeURIComponent(path));reset('Biên tập '+path);blocks=d.blocks.map(b=>({...b,control:field('Khối '+(b.index+1),b.text,'textarea')}));button('Lưu nháp & xem trước',()=>save({page_blocks:{path,blocks:blocks.map(b=>({index:b.index,original:b.original,text:b.control.value}))}},path))})}
if(mode==='documents'){
 button('Thêm tài liệu PDF',()=>documentForm());
 const search=field('Tìm model hoặc thương hiệu');
 const results=el('div');
 root.append(results);
 const docs=new Map((state.documents||[]).filter(d=>['spec','catalog'].includes(d.kind)).map(d=>[d.id,d]));
 Object.values(state.config.documents||{}).forEach(d=>docs.set(d.id,{...docs.get(d.id),...d}));
 function renderDocuments(){
  const query=search.value.trim().toLowerCase();
  results.replaceChildren();
  for(const d of docs.values()){
   if([d.model,d.brand,d.title].join(' ').toLowerCase().includes(query))button(d.title+' · '+(d.status||'Có sẵn'),()=>documentForm(d),results);
  }
 }
 search.oninput=renderDocuments;
 renderDocuments();
}
if(mode==='articles'){button('Thêm bài viết',()=>article());for(const [path,a] of Object.entries(state.config.articles||{}))button(a.title+' · '+a.status,()=>article(a))}
if(mode==='products'){const q=field('Tìm hãng hoặc model');const list=el('div');root.append(list);const render=()=>{list.replaceChildren();state.products.filter(p=>(p.brand+' '+p.model).toLowerCase().includes(q.value.toLowerCase())).slice(0,50).forEach(p=>button(p.brand+' '+p.model,()=>product(p),list))};q.oninput=render;render();button('Thêm sản phẩm',()=>product())}
if(mode==='history'){api('/api/admin/editor/state').then(d=>d.history.forEach(h=>button(new Date(h.created_at).toLocaleString('vi-VN')+' · '+h.summary,async()=>{if(!confirm('Khôi phục toàn bộ nội dung về phiên bản đã chọn?'))return;await api('/api/admin/editor/restore',{history_id:h.id,expected_revision:state.revision});await load();message('Đã khôi phục phiên bản.')}))).catch(e=>message(e.message))}
if(mode==='operations'){const a=el('a','Tải bản sao nội dung JSON');a.href='/api/admin/cms-export';a.className='btn';root.append(a);root.append(el('p','Bản sao JSON chứa nội dung và đường dẫn tệp. IT cần sao lưu riêng toàn bộ kho R2, cấu hình xác thực và mã nguồn.'));button('Kiểm tra lưu trữ',async()=>{const d=await api('/api/health');message(d.storage_ready?'Kho lưu trữ đang hoạt động.':'Kho lưu trữ chưa sẵn sàng.')});root.append(el('p','Chuyển tên miền và phát triển tính năng mới cần IT triển khai từ mã nguồn. Không thay đổi DNS khi chưa kiểm tra đăng nhập, dữ liệu, SSL và khả năng quay lại.'))}
}
function article(a={}){reset('Biên tập bài viết');const type=select('Chuyên mục',[['tin-tuc','Tin tức'],['kien-thuc','Kiến thức']],a.type||'tin-tuc'),slug=field('Đường dẫn (chữ thường-khong-dau)',a.slug),title=field('Tiêu đề',a.title),description=field('Giới thiệu',a.description,'textarea'),image=field('Ảnh đại diện: URL HTTPS hoặc tệp đã tải',a.image);button('Tải ảnh',()=>upload(image));const st=select('Trạng thái',[['draft','Bản nháp'],['published','Công bố']],a.status||'draft');const parts=[];function part(s={}){const h=field('Tiêu đề phần',s.heading),b=field('Nội dung phần (dòng trống để tách đoạn)',s.body,'textarea');parts.push({h,b})}(a.sections||[{}]).forEach(part);button('Thêm phần nội dung',()=>part());button('Lưu nháp & xem trước',()=>save({article:{type:type.value,slug:slug.value,title:title.value,description:description.value,image:image.value,status:st.value,sections:parts.map(p=>({heading:p.h.value,body:p.b.value}))}},'/'+type.value+'/'+slug.value+'/'))}
function product(p={}){reset('Biên tập sản phẩm');if(p.slug){const actions=el('div');root.append(actions);button('Chỉnh giá hiển thị',()=>priceForm(p),actions)}const fields={};for(const [k,l]of Object.entries({slug:'Đường dẫn',brand:'Hãng',model:'Model',name:'Tên sản phẩm',desc:'Mô tả',image:'Ảnh sản phẩm',source:'Nguồn hãng'}))fields[k]=field(l,p[k],k==='desc'?'textarea':'input');if(p.slug)fields.slug.readOnly=true;button('Tải ảnh',()=>upload(fields.image));const cat=select('Danh mục',state.categories.map(c=>[c,c]),p.category||state.categories[0]);const collection=select('Nhóm thiết bị chi tiết',Object.entries(state.collections).filter(([k])=>!Object.values(state.collections).some(x=>x.parent===k)).map(([k,v])=>[k,v.label]),p.collection_ids?.at(-1)||'uc-phone-ip');const st=select('Trạng thái',[['draft','Bản nháp (giữ bản hiện tại)'],['published','Công bố'],['hidden','Ẩn khỏi danh mục']],p.status||'published');const specs=field('Thông số: mỗi dòng Tên: Giá trị',Object.entries(p.specs||{}).map(([k,v])=>k+': '+v).join('\n'),'textarea');button('Lưu nháp & xem trước',()=>{const ids=[];let k=collection.value;while(k){ids.unshift(k);k=state.collections[k]?.parent}return save({product:{...Object.fromEntries(Object.entries(fields).map(([k,v])=>[k,v.value])),category:cat.value,collection_ids:ids,status:st.value,specs:Object.fromEntries(specs.value.split('\n').filter(Boolean).map(line=>{const i=line.indexOf(':');if(i<1)throw Error('Mỗi dòng thông số cần có dấu hai chấm.');return[line.slice(0,i).trim(),line.slice(i+1).trim()]}))}},p.url||'/san-pham/'+fields.slug.value)})}

const formatVnd=value=>new Intl.NumberFormat('vi-VN').format(value)+' ₫';
function parseVnd(input){
 const value=input.trim();
 if(!/^(?:[0-9]+|[0-9]{1,3}(?:\.[0-9]{3})+)$/.test(value))return null;
 const amount=Number(value.replaceAll('.',''));
 return Number.isSafeInteger(amount)&&amount>0?amount:null;
}

function priceForm(product){
 const name=product.brand+' '+product.model;
 reset('Giá hiển thị · '+name);
 pricingSlug=product.slug;
 const live=state.config.product_prices_vnd?.[product.slug];
 const hasPrice=Number.isSafeInteger(live)&&live>0;

 const form=el('form');
 form.className='cms-price-form';
 form.method='post';
 root.append(form);
 const controls=el('div');
 controls.className='cms-price-controls';
 form.append(controls);
 const mode=select('Cách hiển thị',[
  ['contact','Liên hệ báo giá'],
  ['listed','Hiển thị giá VND']
 ],hasPrice?'listed':'contact',controls);
 mode.name='price_mode';
 const amount=field('Giá bán (VND)',hasPrice?String(live):'','input',controls);
 amount.name='price_vnd';
 amount.inputMode='numeric';
 amount.maxLength=21;
 amount.placeholder='Ví dụ 125.000.000';
 const readout=el('output');
 readout.className='cms-price-readout';
 readout.setAttribute('aria-live','polite');
 form.append(readout);
 const actions=el('div');
 actions.className='cms-price-actions';
 form.append(actions);
 const submit=el('button','Lưu nháp & xem trước');
 submit.className='btn';
 submit.type='submit';
 actions.append(submit);
 button('Về danh sách sản phẩm',()=>menu('products'),actions);

 function refresh(){
  const listed=mode.value==='listed';
  amount.closest('label').hidden=!listed;
  amount.disabled=!listed;
  amount.required=listed;
  const value=listed?parseVnd(amount.value):null;
  amount.setCustomValidity(listed&&amount.value.trim()&&value===null?'Nhập giá VND bằng số nguyên lớn hơn 0.':'');
  readout.hidden=value===null;
  readout.textContent=value===null?'':formatVnd(value);
 }
 function changed(){
  clearDraft();
  refresh();
 }
 mode.addEventListener('change',changed);
 amount.addEventListener('input',changed);
 refresh();
 form.addEventListener('submit',async event=>{
  event.preventDefault();
  if(submit.disabled||!form.reportValidity())return;
  const pricing={slug:product.slug,mode:mode.value};
  if(pricing.mode==='listed')pricing.amount_vnd=parseVnd(amount.value);
  submit.disabled=true;
  try{
   await save({product_pricing:pricing},product.url||'/san-pham/'+product.slug,'Giá hiển thị · '+name);
  }catch(error){message(error.message)}
  finally{submit.disabled=false}
 });
}

function documentForm(d={}){
 reset('Cập nhật tài liệu PDF');
 root.append(el('p','Chọn PDF đúng model, tối đa 8 MB. Lưu nháp để xem trước rồi xuất bản file mới.'));
 if(d.format==='PDF'&&(d.url?.startsWith('/api/')||d.url?.startsWith('/assets/datasheets/'))){
  const existing=el('a','Mở file PDF hiện tại');
  existing.href=d.url;
  existing.target='_blank';
  existing.rel='noopener';
  root.append(existing);
 }
 const id=d.id||'doc-'+crypto.randomUUID();
 const title=field('Tên tài liệu',d.title);
 const model=field('Mã model',d.model);
 const brand=field('Thương hiệu',d.brand);
 const description=field('Mô tả ngắn',d.description,'textarea');
 const kind=select('Loại tài liệu',[['spec','Datasheet / Thông số kỹ thuật'],['catalog','Catalogue']],d.kind||'spec');
 const url=field('File PDF đã tải lên',d.uploaded?d.url:'');
 url.readOnly=true;
 button('Tải lên / thay thế file PDF',()=>upload(url,'application/pdf,.pdf'));
 const status=select('Trạng thái',[['published','Công bố'],['draft','Bản nháp'],['hidden','Ẩn tài liệu']],d.status||'published');
 button('Lưu nháp & xem trước',()=>save({
  document:{id,title:title.value,model:model.value.trim(),brand:brand.value,description:description.value,kind:kind.value,url:url.value,status:status.value}
 },'/tai-lieu/?'+new URLSearchParams({type:kind.value,q:model.value.trim(),brand:brand.value})));
}
const docsButton=el('button','Tài liệu PDF');docsButton.type='button';docsButton.className='btn outline small';docsButton.onclick=()=>menu('documents');$('#cms-tools').append(docsButton);

const publish=$('#cms-publish');
publish.onclick=async()=>{
 if(!draft||publish.disabled)return;
 const selected=pricingSlug;
 publish.disabled=true;
 try{await api('/api/admin/editor/apply',{draft_id:draft});await load(selected);message('Đã xuất bản thành công.')}
 catch(e){message(e.message)}
 finally{publish.disabled=false}
};
document.querySelectorAll('[data-cms-mode]').forEach(b=>b.onclick=()=>menu(b.dataset.cmsMode));
load(new URLSearchParams(location.search).get('gia'));
})();
