import {boqRows} from './boq-allocations.mjs';
const BLUE='30357E',INK='20314F',MUTED='667890',PALE='F2F5FA';
const cellText=x=>String(x??'').replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g,'').slice(0,32767);
function heading(ws,title,subtitle,columns){ws.mergeCells(1,1,1,columns);ws.getCell(1,1).value=title;ws.getRow(1).height=32;ws.getCell(1,1).font={name:'Calibri',size:18,bold:true,color:{argb:BLUE}};ws.mergeCells(2,1,2,columns);ws.getCell(2,1).value=cellText(subtitle);ws.getRow(2).height=28;ws.getCell(2,1).font={name:'Calibri',size:12,color:{argb:INK}};ws.mergeCells(3,1,3,columns);ws.getCell(3,1).value='VINTECH VIỆT NAM · Cấu hình sơ bộ, cần xác nhận model và khả năng cung cấp khi báo giá.';ws.getRow(3).height=30;ws.getCell(3,1).alignment={wrapText:true,vertical:'middle'};ws.getCell(3,1).font={name:'Calibri',size:11,italic:true,color:{argb:MUTED}};ws.views=[{state:'frozen',ySplit:5}];ws.pageSetup={paperSize:9,orientation:'landscape',fitToPage:true,fitToWidth:1,fitToHeight:0,printTitlesRow:'1:5',margins:{left:.3,right:.3,top:.4,bottom:.4,header:.2,footer:.2}};ws.headerFooter={oddFooter:'Vintech Việt Nam | Trang &P / &N'};}
function table(ws,headers,rows,widths){ws.getRow(5).values=headers;ws.getRow(5).height=28;ws.getRow(5).eachCell(c=>{c.fill={type:'pattern',pattern:'solid',fgColor:{argb:BLUE}};c.font={name:'Calibri',bold:true,color:{argb:'FFFFFF'},size:11};c.alignment={vertical:'middle',wrapText:true}});for(const values of rows){const row=ws.addRow(values.map(v=>typeof v==='number'?v:cellText(v)));const lines=Math.max(...values.map((v,i)=>Math.ceil(cellText(v).length/(widths[i]||30))));row.height=Math.max(36,Math.min(180,lines*15+12));row.eachCell({includeEmpty:true},(c,i)=>{c.font={name:'Calibri',size:11,color:{argb:INK}};c.alignment={vertical:'top',wrapText:true};c.border={bottom:{style:'thin',color:{argb:'E0E6EF'}}};if(row.number%2===0)c.fill={type:'pattern',pattern:'solid',fgColor:{argb:PALE}};if(i===1)c.alignment={vertical:'top',horizontal:'center'}})}widths.forEach((w,i)=>ws.getColumn(i+1).width=w);ws.autoFilter={from:{row:5,column:1},to:{row:Math.max(5,ws.rowCount),column:headers.length}};}
export function createBoqWorkbook(ExcelJS, plan, products = [], fields = []) {
  const wb = new ExcelJS.Workbook();
  wb.creator = 'Vintech Việt Nam';
  wb.subject = 'Danh sách cấu hình hệ thống sơ bộ';
  wb.title = 'VINTECH BOQ · ' + cellText(plan.title);
  wb.created = new Date();

  const bySlug = new Map(products.map(product => [product.slug, product]));
  const lines = boqRows(plan);
  const hasLocations = Boolean(plan.allocations) || plan.mode === 'uc';
  const headers = ['STT','Hạng mục','Thương hiệu','Model','Số lượng','Đơn vị','Ghi chú / Điều kiện xác nhận','Nguồn thông tin'];
  const widths = [6,32,20,26,12,15,62,44];
  if (hasLocations) {
    headers.push('Vị trí sử dụng');
    widths.push(28);
  }
  const rows = lines.map((line, index) => {
    const product = bySlug.get(line.model);
    return [
      index + 1, line.name, product?.brand || '', product?.model || 'Chưa chọn model', line.qty,
      line.unit || 'Chiếc / Bộ', line.note, product?.source_url || product?.source || '',
      ...(hasLocations ? [line.location || ''] : []),
    ];
  });
  const boq = wb.addWorksheet('BOQ');
  heading(boq, 'DANH SÁCH CẤU HÌNH (BOQ)', plan.title, headers.length);
  table(boq, headers, rows, widths);
  boq.getColumn(5).numFmt = '#,##0';
  boq.getColumn(5).alignment = { horizontal: 'center', vertical: 'top' };

  const inputs = wb.addWorksheet('Thông số & Điều kiện');
  heading(inputs, 'THÔNG SỐ & ĐIỀU KIỆN THIẾT KẾ', plan.title, 3);
  const totals = new Map();
  for (const line of lines) totals.set(line.key, (totals.get(line.key) || 0) + line.qty);
  const allocationSummary = plan.allocations ? plan.rows.map(item => [
    'Đối chiếu BOQ', item.name,
    'Nhu cầu đã tính: ' + item.qty + ' · Tổng BOQ: ' + (totals.get(item.key) || 0),
  ]) : [];
  const details = [
    ...(plan.inputs || Object.entries(plan.values || {}).map(([key, value]) => ({ key, value })))
      .map(input => ['Đầu vào', input.label || fields.find(field => field[0] === input.key)?.[1] || input.key, input.value]),
    ...(plan.metrics || []).map(metric => ['Kết quả tính', metric.label, [String(metric.value), metric.unit].filter(Boolean).join(' ')]),
    ...allocationSummary,
    ...(plan.formulas || []).map((text, index) => ['Công thức', String(index + 1), text]),
    ...(plan.assumptions || []).map((text, index) => ['Điều kiện xác nhận', String(index + 1), text]),
    ['Trạng thái','Phạm vi sử dụng','PHƯƠNG ÁN SƠ BỘ — CẦN KHẢO SÁT VÀ XÁC NHẬN KỸ THUẬT'],
  ];
  table(inputs, ['Nhóm thông tin','Thông số','Giá trị / Nội dung'], details, [24,46,100]);
  return wb;
}

let loading;
function loadExcel(){if(window.ExcelJS)return Promise.resolve(window.ExcelJS);if(!loading)loading=new Promise((resolve,reject)=>{const script=document.createElement('script');script.src='/vendor/exceljs.min.js';script.onload=()=>window.ExcelJS?resolve(window.ExcelJS):reject(Error('Không khởi tạo được Excel.'));script.onerror=()=>reject(Error('Không tải được bộ xuất Excel. Vui lòng thử lại.'));document.head.append(script)}).catch(e=>{loading=null;throw e});return loading;}
export async function downloadBoqExcel(plan,products,fields){const ExcelJS=await loadExcel(),wb=createBoqWorkbook(ExcelJS,plan,products,fields),buffer=await wb.xlsx.writeBuffer(),blob=new Blob([buffer],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='VINTECH_BOQ_'+plan.mode+'.xlsx';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),10000);}
