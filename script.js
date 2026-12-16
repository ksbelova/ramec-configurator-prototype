"use strict";

// Демонстрационные данные исходного прототипа.
const components = {
            cases: [
                { id: "k230", name: "K230 SFF", compatibleMotherboards: ["H610"], basePrice: 5000 },
                { id: "k250", name: "K250 MT", compatibleMotherboards: ["H610"], basePrice: 4500 },
                { id: "k435", name: "K435 SFF", compatibleMotherboards: ["B620"], basePrice: 7000 },
                { id: "k455", name: "K455 MT", compatibleMotherboards: ["B620"], basePrice: 6500 },
                { id: "k630", name: "K630 SFF", compatibleMotherboards: ["B760"], basePrice: 8000 },
                { id: "k650", name: "K650 MT", compatibleMotherboards: ["B760"], basePrice: 7500 }
            ],
            motherboards: [
                { id: "h610", name: "ASUS Prime H610M-K", cpus: ["G7400", "i3-12100", "i5-12400", "i3-13100", "i5-13400"], price: 12000, maxQuantity: 4 },
                { id: "b620", name: "ASUS Prime B620M-K", cpus: ["r5-8500G", "r5-8600G", "r7-8700G"], price: 15000, maxQuantity: 4 },
                { id: "b760", name: "ASUS Prime B760M-K", cpus: ["i3-12100", "i5-13400", "i7-13700", "i7-14700"], price: 18000, maxQuantity: 4 }
            ],
            cpus: [
                { name: "G7400", price: 8000 },
                { name: "i3-12100", price: 12000 },
                { name: "i5-12400", price: 18000 },
                { name: "i3-13100", price: 14000 },
                { name: "i5-13400", price: 22000 },
                { name: "r5-8500G", price: 15000 },
                { name: "r5-8600G", price: 20000 },
                { name: "r7-8700G", price: 28000 },
                { name: "i7-13700", price: 30000 },
                { name: "i7-14700", price: 35000 }
            ],
            ram: [
                { name: "8Gb DDR4", price: 3000, maxQuantity: 2 },
                { name: "16Gb DDR4", price: 6000, maxQuantity: 2 },
                { name: "32Gb DDR4", price: 12000, maxQuantity: 2 },
                { name: "8Gb DDR5", price: 4000, maxQuantity: 2 },
                { name: "16Gb DDR5", price: 8000, maxQuantity: 2 },
                { name: "32Gb DDR5", price: 16000, maxQuantity: 2 }
            ],
            storage: [
                { name: "256Gb SSD", price: 5000 },
                { name: "512Gb SSD", price: 8000 },
                { name: "1Tb SSD", price: 12000 }
            ],
            coolers: [
                { name: "Стандартный", price: 2000 },
                { name: "Улучшенный", price: 4000 },
                { name: "Жидкостное охлаждение", price: 8000 }
            ],
            psus: [
                { name: "300W", price: 3000 },
                { name: "450W", price: 5000 },
                { name: "600W", price: 7000 }
            ]
        };

const $ = id => document.getElementById(id);
const fields = ['cpu','ram','storage','cooler','psu'];
const money = value => new Intl.NumberFormat('ru-RU', {style:'currency', currency:'USD', currencyDisplay:'code'}).format(value);
function boardsFor(chassis) {
    return chassis ? components.motherboards.filter(m => chassis.compatibleMotherboards.some(id => id.toLowerCase() === m.id)) : [];
}
function getItem(list, value, key='name') { return list.find(item => item[key] === value); }
function selectedCase() { return getItem(components.cases, $('case-select').value, 'id'); }
function selectedBoard() { return getItem(boardsFor(selectedCase()), $('motherboard-select').value, 'id'); }
function populate(id, items, placeholder, key='name') {
    const select = $(id);
    select.replaceChildren(new Option(placeholder, ''));
    for (const item of items) select.add(new Option(item.name, item[key]));
    select.disabled = !items.length;
}
function setQty(id, value) { $(`${id}-quantity`).textContent = String(value); }
function qty(id) { return Number($(`${id}-quantity`).textContent); }
function resetOptions() {
    fields.forEach(id => populate(`${id}-select`, [], '— Выберите —'));
    setQty('ram', 1); setQty('mb', 1);
    $('wifi-checkbox').checked = false; $('bt-checkbox').checked = false;
    $('warranty-select').value = '3';
    $('custom-options').style.display = 'none';
}
function changeCase() {
    resetOptions();
    populate('motherboard-select', boardsFor(selectedCase()), selectedCase() ? '— Выберите материнскую плату —' : '— Сначала выберите корпус —', 'id');
    render();
}
function changeBoard() {
    resetOptions();
    const board = selectedBoard();
    if (board) {
        populate('cpu-select', components.cpus.filter(cpu => board.cpus.includes(cpu.name)), '— Выберите процессор —');
        populate('ram-select', components.ram, '— Выберите объём памяти —');
        populate('storage-select', components.storage, '— Выберите накопитель —');
        populate('cooler-select', components.coolers, '— Выберите кулер —');
        populate('psu-select', components.psus, '— Выберите блок питания —');
        $('custom-options').style.display = 'block';
    }
    render();
}
function configuration() {
    const chassis = selectedCase(), board = selectedBoard();
    if (!chassis || !board) return null;
    const cpu = getItem(components.cpus.filter(c => board.cpus.includes(c.name)), $('cpu-select').value);
    const ram = getItem(components.ram, $('ram-select').value);
    const storage = getItem(components.storage, $('storage-select').value);
    const cooler = getItem(components.coolers, $('cooler-select').value);
    const psu = getItem(components.psus, $('psu-select').value);
    const warranty = $('warranty-select').selectedOptions[0];
    const mbCount = qty('mb'), ramCount = qty('ram');
    if (!cpu || !ram || !storage || !cooler || !psu || !warranty || !['1','3','5'].includes(warranty.value) || !Number.isInteger(mbCount) || mbCount < 1 || mbCount > board.maxQuantity || !Number.isInteger(ramCount) || ramCount < 1 || ramCount > ram.maxQuantity) return null;
    const wifi = $('wifi-checkbox').checked, bt = $('bt-checkbox').checked;
    const parts = [`ПК РАМЭК ${chassis.name}`, cpu.name, `${ramCount}x${ram.name}`, storage.name.split(' ')[0]];
    if (wifi || bt) parts.push(wifi && bt ? 'WiFi+BT' : wifi ? 'WiFi' : 'BT');
    parts.push(psu.name, 'K+M', 'NoOS', warranty.textContent);
    // Исходная демонстрационная формула: не заменяется актуальными налоговыми ставками.
    const base = chassis.basePrice + board.price * mbCount + cpu.price + ram.price * ramCount + storage.price + cooler.price + psu.price;
    const rrc = Math.round(base * 1.18 * 2 * 100) / 100;
    const rows = [ ['Корпус', chassis.name, 1], ['Материнская плата', board.name, mbCount], ['Процессор', cpu.name, 1], ['Оперативная память', ram.name, ramCount], ['Накопитель', storage.name, 1], ['Кулер', cooler.name, 1], ['Блок питания', psu.name, 1], ['Wi-Fi', wifi ? 'Выбран' : 'Не выбран', '—'], ['Bluetooth', bt ? 'Выбран' : 'Не выбран', '—'], ['Гарантия', warranty.textContent, '—'] ];
    return {name:parts.join('/'), rrc, rows};
}
function render() {
    const ram = getItem(components.ram, $('ram-select').value), board = selectedBoard();
    for (const [id, item] of [['ram', ram], ['mb', board]]) {
        const max = item?.maxQuantity || 1;
        setQty(id, Math.min(max, Math.max(1, qty(id))));
        $(`${id}-decrease`).disabled = !item || qty(id) <= 1;
        $(`${id}-increase`).disabled = !item || qty(id) >= max;
    }
    const config = configuration();
    $('custom-result-name').textContent = config?.name || '';
    $('rrc-price').textContent = config ? money(config.rrc) : '—';
    $('result-status').hidden = !!config;
    $('custom-export-pdf').disabled = !config;
    $('custom-reset').disabled = !selectedCase();
}
function init() {
    populate('case-select', components.cases, '— Выберите корпус —', 'id');
    $('case-select').addEventListener('change', changeCase);
    $('motherboard-select').addEventListener('change', changeBoard);
    for (const id of [...fields.map(k=>`${k}-select`), 'warranty-select', 'wifi-checkbox', 'bt-checkbox']) $(id).addEventListener('change', () => {if (id === 'ram-select') setQty('ram',1); render();});
    for (const id of ['ram','mb']) for (const [action,delta] of [['increase',1],['decrease',-1]]) $(`${id}-${action}`).addEventListener('click', () => {setQty(id,qty(id)+delta); render();});
    $('custom-reset').addEventListener('click', () => {if (confirm('Сбросить текущую конфигурацию?')) {$('case-select').value=''; changeCase();}});
    $('custom-export-pdf').addEventListener('click', async () => {
        const config = configuration();
        if (!config) return;
        try { await downloadConfigurationPDF(config, money(config.rrc)); }
        catch (error) { console.error(error); alert('Не удалось создать PDF. Попробуйте ещё раз.'); }
    });
    changeCase();
}
document.addEventListener('DOMContentLoaded', init);
