import { useEffect, useMemo, useState } from 'react';
import { Activity, ArrowRight, Car, Check, ChevronRight, Clock, Compass, LocateFixed, MapPin, Moon, Navigation, ParkingCircle, Plug, Search, Settings, SlidersHorizontal, Sun, Ticket, X, Zap } from 'lucide-react';
import { initialLots, initialSpaces } from './data';
import { allocateSpace, buildRoute } from './algorithm';
import type { ParkingLot, ParkingSpace, ParkingRecord, Vehicle, LotType } from './types';

type Tab = '探索' | '我的停車' | '車輛設定';
const defaultVehicle: Vehicle = { name: '我的車輛', plate: 'ABC-1234', height: 1.75, width: 1.85, length: 4.6, electric: false, accessible: false, preferNearLift: true };
const read = <T,>(key: string, fallback: T): T => { try { const value = localStorage.getItem(key); return value ? JSON.parse(value) as T : fallback; } catch { return fallback; } };

export default function App() {
  const [dark, setDark] = useState(() => read('pf-theme', 'light') === 'dark');
  const [tab, setTab] = useState<Tab>('探索');
  const [lots, setLots] = useState<ParkingLot[]>(() => read('pf-lots', initialLots));
  const [spaces, setSpaces] = useState<ParkingSpace[]>(() => read('pf-spaces', initialSpaces));
  const [vehicle, setVehicle] = useState<Vehicle>(() => read('pf-vehicle', defaultVehicle));
  const [records, setRecords] = useState<ParkingRecord[]>(() => read('pf-records', []));
  const [selected, setSelected] = useState<string | null>(null);
  const [typeFilter, setTypeFilter] = useState<LotType | '全部'>('全部');
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [query, setQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [assigned, setAssigned] = useState<ParkingSpace | null>(null);
  const [routeStep, setRouteStep] = useState(0);
  const [toast, setToast] = useState('');

  useEffect(() => { localStorage.setItem('pf-theme', dark ? 'dark' : 'light'); }, [dark]);
  useEffect(() => { localStorage.setItem('pf-lots', JSON.stringify(lots)); }, [lots]);
  useEffect(() => { localStorage.setItem('pf-spaces', JSON.stringify(spaces)); }, [spaces]);
  useEffect(() => { localStorage.setItem('pf-vehicle', JSON.stringify(vehicle)); }, [vehicle]);
  useEffect(() => { localStorage.setItem('pf-records', JSON.stringify(records)); }, [records]);
  const notify = (message: string) => { setToast(message); window.setTimeout(() => setToast(''), 2600); };
  const currentRecord = records.find(record => !record.departedAt);
  const filtered = useMemo(() => lots.filter(lot =>
    (typeFilter === '全部' || lot.type === typeFilter) &&
    (!onlyAvailable || lot.available > 0) &&
    (!query || lot.name.includes(query) || lot.address.includes(query))
  ), [lots, typeFilter, onlyAvailable, query]);
  const activeLot = lots.find(lot => lot.id === selected);
  const routeData = assigned ? buildRoute(assigned) : null;

  const startAllocation = () => {
    const result = allocateSpace(spaces, vehicle);
    if (!result) { notify('目前沒有符合車輛條件的空位'); return; }
    setSpaces(old => old.map(space => space.id === result.space.id ? { ...space, status: 'reserved' } : space));
    setAssigned({ ...result.space, status: 'reserved' });
    setSelected('lot-a'); setRouteStep(0);
  };
  const confirmParked = () => {
    if (!assigned) return;
    setSpaces(old => old.map(space => space.id === assigned.id ? { ...space, status: 'occupied' } : space));
    setLots(old => old.map(lot => lot.id === 'lot-a' ? { ...lot, available: Math.max(0, lot.available - 1) } : lot));
    setRecords(old => [{ id: String(Date.now()), lotName: '市民大道立體停車場', spaceId: assigned.number, floor: assigned.floor, zone: assigned.zone, parkedAt: new Date().toISOString() }, ...old]);
    setAssigned(null); setTab('我的停車'); notify('停車完成，已儲存車位資訊');
  };
  const finishParking = () => {
    if (!currentRecord) return;
    setRecords(old => old.map(record => record.id === currentRecord.id ? { ...record, departedAt: new Date().toISOString() } : record));
    setSpaces(old => old.map(space => space.number === currentRecord.spaceId ? { ...space, status: 'available' } : space));
    setLots(old => old.map(lot => lot.id === 'lot-a' ? { ...lot, available: Math.min(lot.total, lot.available + 1) } : lot));
    notify('已完成離場，歡迎再次使用');
  };
  const resetDemo = () => { setLots(initialLots); setSpaces(initialSpaces); setRecords([]); setAssigned(null); setSelected(null); notify('示範資料已重設'); };
  const updateVehicle = (key: keyof Vehicle, value: string | number | boolean) => setVehicle(old => ({ ...old, [key]: value }));

  return <div className={`app ${dark ? 'dark' : ''}`}>
    <header className="topbar"><div className="brand"><div className="brand-mark"><ParkingCircle size={21}/></div><div><b>ParkFlow</b><small>SMART PARKING</small></div></div><div className="top-actions"><span className="live"><i/> MOCK 示範資料</span><button className="icon-btn" onClick={() => setDark(!dark)} aria-label="切換主題">{dark ? <Sun size={19}/> : <Moon size={19}/>}</button><button className="icon-btn" onClick={() => setTab('車輛設定')} aria-label="車輛設定"><Settings size={19}/></button></div></header>
    <main className="shell">
      <section className="intro"><div><p className="eyebrow">SMART MOBILITY · TAIPEI</p><h1>{tab === '探索' ? '找到車位，從容出發。' : tab === '我的停車' ? '你的停車行程。' : '車輛資料設定。'}</h1><p className="sub">{tab === '探索' ? '掌握周邊停車資訊，讓停車變得更簡單。' : tab === '我的停車' ? '查看目前車位、尋車位置與停車紀錄。' : '讓系統依照車輛條件，分配合適的停車空間。'}</p></div><div className="location-pill"><LocateFixed size={16}/> 台北市・中山／中正區 <span>模擬定位</span></div></section>
      {tab === '探索' && <>
        <div className="search-row"><div className="searchbox"><Search size={18}/><input value={query} onChange={event => setQuery(event.target.value)} placeholder="搜尋停車場或地點"/><button onClick={() => setQuery('')} aria-label="清除搜尋"><X size={15}/></button></div><button className={`filter-btn ${showFilters ? 'active' : ''}`} onClick={() => setShowFilters(!showFilters)}><SlidersHorizontal size={17}/> 篩選</button></div>
        {showFilters && <div className="filter-panel"><div><label>停車場類型</label><div className="chips">{(['全部', '平面', '停車塔', '機械式', '路邊'] as const).map(type => <button key={type} className={typeFilter === type ? 'chip selected' : 'chip'} onClick={() => setTypeFilter(type)}>{type}</button>)}</div></div><label className="switchline"><input type="checkbox" checked={onlyAvailable} onChange={event => setOnlyAvailable(event.target.checked)}/> 只顯示有空位</label></div>}
        <div className="content-grid"><section className="map-panel"><div className="panel-head"><div><b>附近停車場</b><small>依距離排序・共 {filtered.length} 個地點</small></div><button className="text-btn" onClick={() => notify('已更新模擬停車場資料')}><Activity size={15}/> 更新</button></div><div className="map-art"><span className="map-label label-park">華山文創園區</span><span className="map-label label-road">市民大道</span><span className="map-label label-road2">新生北路</span><div className="park-block block-a">華山<br/>1914</div><div className="park-block block-b">光華<br/>商場</div><div className="road road-h"/><div className="road road-v"/><div className="road road-diag"/><div className="map-water"/><div className="you-are-here"><span/><small>你的位置</small></div>{filtered.map((lot, index) => <button key={lot.id} className={`map-pin pin-${index} ${selected === lot.id ? 'pin-active' : ''} ${lot.available === 0 ? 'pin-full' : ''}`} onClick={() => setSelected(lot.id)}><MapPin size={15}/><b>{lot.available}</b></button>)}<div className="map-legend"><span><i className="green"/>有空位</span><span><i className="red"/>已滿</span></div><button className="map-locate" onClick={() => notify('已定位至目前模擬位置')}><LocateFixed size={18}/></button></div><div className="map-foot"><span><MapPin size={14}/> 目前位置為模擬座標</span><span>地圖示意</span></div></section>
          <section className="lot-list"><div className="list-heading"><b>推薦停車場</b><span>距離由近到遠</span></div>{filtered.map(lot => <LotCard key={lot.id} lot={lot} selected={selected === lot.id} onClick={() => setSelected(lot.id)}/>)}{filtered.length === 0 && <div className="empty">沒有符合條件的停車場，請調整篩選條件。</div>}</section></div>
        {activeLot && <section className="detail-panel"><div className="detail-top"><div><span className="type-tag">{activeLot.type}</span><h2>{activeLot.name}</h2><p><MapPin size={14}/>{activeLot.address}</p></div><button className="icon-btn" onClick={() => setSelected(null)} aria-label="關閉"><X size={18}/></button></div><div className="detail-stats"><div><strong className={activeLot.available > 0 ? 'green-text' : 'red-text'}>{activeLot.available}</strong><small>剩餘車位 / {activeLot.total}</small></div><div><strong>{activeLot.rate}</strong><small>收費方式</small></div><div><strong>{activeLot.height.toFixed(1)} m</strong><small>車高限制</small></div></div><div className="detail-tags"><span><Clock size={14}/>{activeLot.hours}</span>{activeLot.ev && <span><Plug size={14}/> EV 充電</span>}{activeLot.accessible && <span>♿ 無障礙車位</span>}</div><div className="detail-bottom"><small>資料更新：{activeLot.updated} · 示範資料</small><button className="primary-btn" onClick={() => { if (activeLot.id !== 'lot-a') { notify('此示範僅開放市民大道停車場進行室內派位'); return; } if (activeLot.available <= 0) { notify('目前沒有空位'); return; } startAllocation(); }}>智慧派位並導航 <ArrowRight size={17}/></button></div></section>}
      </>}
      {tab === '我的停車' && <section className="myparking">{currentRecord ? <><div className="current-card"><div className="current-head"><span className="status-dot"/> 停車中 <span className="since">{new Date(currentRecord.parkedAt).toLocaleString('zh-TW', { hour: '2-digit', minute: '2-digit' })} 入場</span></div><h2>{currentRecord.lotName}</h2><div className="space-ticket"><div><small>你的車位</small><strong>{currentRecord.spaceId}</strong></div><div><small>樓層／區域</small><b>{currentRecord.floor} · {currentRecord.zone}</b></div><Ticket size={30}/></div><div className="record-actions"><button className="secondary-btn" onClick={() => notify(`請前往 ${currentRecord.floor} ${currentRecord.spaceId} 尋車（模擬）`)}><Compass size={17}/> 導航至車位</button><button className="primary-btn" onClick={finishParking}>完成離場 <ArrowRight size={16}/></button></div></div><div className="hint-card"><b>離場提醒</b><p>離開車位前，請確認隨身物品。完成離場後，系統會釋放此車位並更新空位數。</p></div></> : <div className="no-record"><div className="empty-icon"><Car size={28}/></div><h2>目前沒有停車中的紀錄</h2><p>完成一次智慧派位並停妥後，車位資訊會顯示在這裡。</p><button className="primary-btn" onClick={() => setTab('探索')}>尋找附近車位 <ArrowRight size={16}/></button></div>}<div className="history"><div className="panel-head"><div><b>歷史停車紀錄</b><small>保存在目前瀏覽器</small></div></div>{records.filter(record => record.departedAt).map(record => <div className="history-row" key={record.id}><div className="history-icon"><Car size={18}/></div><div><b>{record.lotName}</b><small>{record.floor} · {record.spaceId} · {new Date(record.parkedAt).toLocaleDateString('zh-TW')}</small></div><span>已離場</span></div>)}{records.filter(record => record.departedAt).length === 0 && <p className="muted">尚無歷史紀錄</p>}</div></section>}
      {tab === '車輛設定' && <section className="vehicle-page"><div className="vehicle-card"><div className="vehicle-title"><div className="vehicle-icon"><Car size={22}/></div><div><b>我的車輛</b><small>車輛條件會用於智慧派位篩選</small></div></div><div className="form-grid"><label>車輛名稱<input value={vehicle.name} onChange={event => updateVehicle('name', event.target.value)}/></label><label>車牌（選填）<input value={vehicle.plate} onChange={event => updateVehicle('plate', event.target.value)}/></label><label>車高（公尺）<input type="number" step="0.05" value={vehicle.height} onChange={event => updateVehicle('height', Number(event.target.value))}/></label><label>車寬（公尺）<input type="number" step="0.05" value={vehicle.width} onChange={event => updateVehicle('width', Number(event.target.value))}/></label><label>車長（公尺）<input type="number" step="0.05" value={vehicle.length} onChange={event => updateVehicle('length', Number(event.target.value))}/></label></div><div className="preferences"><label><input type="checkbox" checked={vehicle.electric} onChange={event => updateVehicle('electric', event.target.checked)}/> 電動車，需要充電車位 <Plug size={15}/></label><label><input type="checkbox" checked={vehicle.accessible} onChange={event => updateVehicle('accessible', event.target.checked)}/> 需要無障礙車位</label><label><input type="checkbox" checked={vehicle.preferNearLift} onChange={event => updateVehicle('preferNearLift', event.target.checked)}/> 優先安排靠近電梯的車位</label></div><div className="form-note"><Zap size={15}/> 系統會先確認車位尺寸與條件，再依距離、樓層、偏好進行評分。</div></div><button className="secondary-btn reset-btn" onClick={resetDemo}>重設所有示範資料</button></section>}
    </main>
    <nav className="bottom-nav">{([{ name: '探索' as Tab, icon: Search }, { name: '我的停車' as Tab, icon: Car }, { name: '車輛設定' as Tab, icon: Settings }]).map(item => <button key={item.name} className={tab === item.name ? 'nav-active' : ''} onClick={() => setTab(item.name)}><item.icon size={19}/><span>{item.name}</span></button>)}</nav>
    {assigned && routeData && <div className="modal-backdrop"><div className="navigation-modal"><div className="modal-head"><div><span className="eyebrow">SMART ALLOCATION</span><h2>已為你找到合適車位</h2></div><button className="icon-btn" aria-label="取消派位" onClick={() => { setSpaces(old => old.map(space => space.id === assigned.id ? { ...space, status: 'available' } : space)); setAssigned(null); notify('已取消派位並釋放車位'); }}><X size={19}/></button></div><div className="assigned-ticket"><div><small>派發車位</small><strong>{assigned.floor} · {assigned.number}</strong><span>{assigned.zone} / 靠近主車道</span></div><div className="score"><b>優選</b><small>符合車輛條件</small></div></div><div className="indoor-map"><svg viewBox="0 0 600 500" role="img" aria-label="室內停車場導航路線"><defs><pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M 20 0 L 0 0 0 20" fill="none" stroke="currentColor" strokeOpacity=".06"/></pattern></defs><rect width="600" height="500" fill="url(#grid)"/><rect x="15" y="145" width="570" height="55" rx="12" className="map-lane"/><rect x="345" y="30" width="55" height="360" rx="12" className="map-lane"/><text x="22" y="132" className="map-caption">車道</text><text x="412" y="50" className="map-caption">電梯／樓梯</text>{Array.from({ length: 24 }, (_, i) => { const x = 55 + (i % 8) * 65, y = 260 + Math.floor(i / 8) * 65; return <g key={i}><rect x={x} y={y} width="42" height="29" rx="4" className={i + 1 === Number(assigned.number.slice(1)) ? 'space-box space-selected' : 'space-box'}/><text x={x + 21} y={y + 19} textAnchor="middle" className="space-text">{i + 1}</text></g>; })}<polyline points={routeData.path.map(node => `${Math.max(20, Math.min(580, node.x))},${Math.max(20, Math.min(480, node.y))}`).join(' ')} fill="none" stroke="#2f8bfa" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="10 7"/><circle cx="36" cy="170" r="11" fill="#2f8bfa" stroke="white" strokeWidth="4"/><text x="20" y="225" className="map-caption">入口</text><circle cx={Math.max(20, Math.min(580, assigned.x + 30))} cy={Math.max(20, Math.min(480, assigned.y + 220))} r="14" fill="#16a36a" stroke="white" strokeWidth="4"/><text x="430" y="465" className="map-caption">{assigned.floor} {assigned.number}</text></svg><div className="map-legend"><span><i className="blue"/> 建議路線</span><span><i className="green"/> 目標車位</span></div></div><div className="route-instruction"><div className="instruction-icon"><Navigation size={20}/></div><div><small>導航步驟 {Math.min(routeStep + 1, routeData.path.length)} / {routeData.path.length}</small><b>{routeStep === 0 ? '從入口直行進入主車道' : routeStep === routeData.path.length - 1 ? '抵達目標車位' : '依照藍色路線前進至下一個轉向點'}</b><span>室內路線為模擬示意，實際場域需部署定位設備。</span></div></div><div className="modal-actions"><button className="secondary-btn" onClick={() => setRouteStep(step => Math.min(step + 1, routeData.path.length - 1))}>下一步 <ChevronRight size={16}/></button><button className="primary-btn" onClick={confirmParked}><Check size={17}/> 我已停妥</button></div></div></div>}
    {toast && <div className="toast"><Check size={16}/>{toast}</div>}
  </div>;
}

function LotCard({ lot, selected, onClick }: { lot: ParkingLot; selected: boolean; onClick: () => void }) {
  const fullness = lot.available === 0 ? 'full' : lot.available < 10 ? 'low' : 'good';
  return <button className={`lot-card ${selected ? 'lot-selected' : ''}`} onClick={onClick}><div className="lot-card-top"><span className="lot-type">{lot.type}</span><span className={`availability ${fullness}`}>{lot.available === 0 ? '已滿' : `剩 ${lot.available} 位`}</span></div><h3>{lot.name}</h3><p className="lot-address"><MapPin size={13}/>{lot.address}</p><div className="lot-meta"><span><Navigation size={13}/>{lot.distance >= 1000 ? `${(lot.distance / 1000).toFixed(1)} km` : `${lot.distance} m`}</span><span><Ticket size={13}/>{lot.rate}</span><span>限高 {lot.height.toFixed(1)}m</span></div><div className="lot-card-bottom"><span>{lot.ev && <><Plug size={13}/> EV 充電</>}{lot.accessible && '　♿ 無障礙'}</span><ChevronRight size={17}/></div></button>;
}