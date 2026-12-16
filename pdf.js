// Локальный экспорт одной страницы A4: Canvas обеспечивает корректную кириллицу
// без CDN, загрузки шрифтов или передачи конфигурации на сервер.
function createConfigurationPDF(config) {
    const canvas = document.createElement('canvas');
    canvas.width = 1240;
    canvas.height = 1754;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas недоступен');
    const W = 620, H = 877;
    ctx.scale(2, 2);
    ctx.fillStyle = '#fff'; ctx.fillRect(0,0,W,H);
    const margin = 36, right = W-margin;
    const text = (value,x,y,size=12,color='#333',bold=false) => {
        ctx.font = `${bold ? 'bold ' : ''}${size}px Arial, sans-serif`;
        ctx.fillStyle = color; ctx.textAlign = 'left'; ctx.textBaseline = 'top';
        ctx.fillText(String(value),x,y);
    };
    const wrap = (value, x, y, width, size=12, color='#333', bold=false, lineHeight=17) => {
        ctx.font = `${bold ? 'bold ' : ''}${size}px Arial, sans-serif`;
        let line = '';
        const tokens = String(value).match(/[^\s/]+\/?|\s+|\//g) || [];
        for (const token of tokens) {
            if (line && ctx.measureText(line + token).width > width) {
                text(line.trim(),x,y,size,color,bold); y += lineHeight; line = '';
            }
            const segment = line ? token : token.trimStart();
            for (const char of segment) {
                if (line && ctx.measureText(line + char).width > width) {
                    text(line.trim(),x,y,size,color,bold); y += lineHeight; line = '';
                }
                line += char;
            }
        }
        if (line.trim()) { text(line.trim(),x,y,size,color,bold); y+=lineHeight; }
        return y;
    };
    const rule = y => { ctx.fillStyle = '#d7e0e5'; ctx.fillRect(margin,y,right-margin,0.7); };
    text('РАМЭК-ВС',margin,36,13,'#0067AB',true);
    text('Спецификация оборудования',margin,62,24,'#111',true);
    text('Демонстрационный прототип  •  '+new Date().toLocaleDateString('ru-RU'),margin,98,11,'#555');
    rule(123);
    text('Краткое наименование',margin,141,11,'#555');
    let y = wrap(config.name,margin,161,right-margin,15,'#0067AB',true,20)+15;
    const rows = config.rows;
    ctx.fillStyle='#E6F2F9'; ctx.fillRect(margin,y,right-margin,30);
    text('Компонент',margin+9,y+8,11,'#0067AB',true);
    text('Значение',margin+176,y+8,11,'#0067AB',true);
    text('Кол-во',right-60,y+8,11,'#0067AB',true); y+=30;
    for (const [label,value,qty] of rows) {
        text(label,margin+9,y+9,11);
        const bottom=wrap(value,margin+176,y+9, right-margin-250,11,'#333',false,15);
        text(qty,right-42,y+9,11);
        y=Math.max(y+31,bottom+7); rule(y);
    }
    y+=18;
    ctx.fillStyle='#E6F2F9'; ctx.fillRect(margin,y,right-margin,59);
    text('Рекомендуемая розничная цена (РРЦ)',margin+12,y+9,12,'#0067AB',true);
    text(new Intl.NumberFormat('ru-RU',{style:'currency',currency:'USD',currencyDisplay:'code'}).format(config.rrc),margin+12,y+28,20,'#111',true); y+=78;
    y=wrap('Цены условные, указаны в долларах США. Документ создан демонстрационным прототипом для портфолио, не является коммерческим предложением или публичной офертой. Совместимость оборудования ограничена правилами прототипа.',margin,y,right-margin,11,'#555',false,16);
    if (y>H-25) throw new Error('Спецификация не помещается на странице');
    // PDF 1.4 с JPEG-изображением в высоком разрешении (около 150 dpi).
    const jpeg = Uint8Array.from(atob(canvas.toDataURL('image/jpeg',0.96).split(',')[1]), c => c.charCodeAt(0));
    const encoder = new TextEncoder(), chunks = [], offsets = [0]; let length=0;
    const push = value => { const bytes=typeof value==='string'?encoder.encode(value):value; chunks.push(bytes); length+=bytes.length; };
    const obj = (n,body) => { offsets[n]=length; push(`${n} 0 obj\n${body}\nendobj\n`); };
    push('%PDF-1.4\n');
    obj(1,'<< /Type /Catalog /Pages 2 0 R >>');
    obj(2,'<< /Type /Pages /Kids [3 0 R] /Count 1 >>');
    obj(3,'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.28 841.89] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>');
    offsets[4]=length;
    push(`4 0 obj\n<< /Type /XObject /Subtype /Image /Width ${canvas.width} /Height ${canvas.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.length} >>\nstream\n`); push(jpeg); push('\nendstream\nendobj\n');
    const stream='q\n595.28 0 0 841.89 0 0 cm\n/Im0 Do\nQ\n';
    obj(5,`<< /Length ${encoder.encode(stream).length} >>\nstream\n${stream}endstream`);
    const xref=length; push('xref\n0 6\n0000000000 65535 f \n');
    for(let i=1;i<=5;i++) push(String(offsets[i]).padStart(10,'0')+' 00000 n \n');
    push(`trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
    return new Blob(chunks,{type:'application/pdf'});
}
function downloadConfigurationPDF(config) {
    const url=URL.createObjectURL(createConfigurationPDF(config));
    const a=document.createElement('a'); a.href=url; a.download='ramec-configuration.pdf';
    document.body.append(a); a.click(); a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),60000);
}
