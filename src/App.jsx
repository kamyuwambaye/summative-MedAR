import { useState, useRef, useEffect, useCallback } from 'react'

/* =========================================================================
   MedAR — AR-inspired anatomy learning prototype
   Single hooks-based React component (App) + local presentational helpers.
   All data is hardcoded sample data — no backend, no external assets.
   ========================================================================= */

/* ----------------------------- SAMPLE DATA ------------------------------ */

const ORGAN_META = {
  heart:    { id: 'heart',    name: 'Heart',    system: 'Cardiovascular', tagline: 'A four-chambered muscular pump', size: '12.4 MB' },
  lungs:    { id: 'lungs',    name: 'Lungs',    system: 'Respiratory',    tagline: 'Gas-exchange organ pair',       size: '9.1 MB'  },
  skeleton: { id: 'skeleton', name: 'Skeleton', system: 'Skeletal',       tagline: 'Axial bones of the upper body', size: '22.7 MB' },
}

// Labeled parts per organ. Heart is the fully-featured model (4+ parts).
const ORGAN_PARTS = {
  heart: [
    { id: 'aorta',         num: 1, name: 'Aorta',           dot: [150, 46],  desc: 'The body’s largest artery. It carries oxygen-rich blood from the left ventricle out to the entire body.' },
    { id: 'rightAtrium',   num: 2, name: 'Right Atrium',    dot: [88, 116],  desc: 'Receives oxygen-poor blood returning from the body via the vena cavae, then passes it to the right ventricle.' },
    { id: 'leftAtrium',    num: 3, name: 'Left Atrium',     dot: [178, 108], desc: 'Receives oxygen-rich blood from the lungs through the pulmonary veins and delivers it to the left ventricle.' },
    { id: 'rightVentricle',num: 4, name: 'Right Ventricle', dot: [90, 210],  desc: 'Pumps oxygen-poor blood to the lungs through the pulmonary artery so it can pick up oxygen.' },
    { id: 'leftVentricle', num: 5, name: 'Left Ventricle',  dot: [160, 210], desc: 'The strongest chamber. It pumps oxygen-rich blood through the aorta to the whole body.' },
  ],
  lungs: [
    { id: 'trachea',   num: 1, name: 'Trachea',    dot: [130, 40],  desc: 'The windpipe. It carries air from the throat down toward the lungs and splits into two main bronchi.' },
    { id: 'rightLung', num: 2, name: 'Right Lung', dot: [78, 150],  desc: 'The right lung has three lobes and is slightly larger than the left. It sits beside the heart.' },
    { id: 'leftLung',  num: 3, name: 'Left Lung',  dot: [184, 150], desc: 'The left lung has two lobes, leaving room for the heart in the cardiac notch.' },
    { id: 'bronchi',   num: 4, name: 'Bronchi',    dot: [131, 108], desc: 'The airways branching from the trachea into each lung, dividing repeatedly into smaller bronchioles.' },
  ],
  skeleton: [
    { id: 'skull',   num: 1, name: 'Skull',    dot: [130, 44],  desc: 'The bony framework of the head that protects the brain and shapes the face.' },
    { id: 'ribcage', num: 2, name: 'Rib Cage', dot: [130, 150], desc: 'Twelve pairs of ribs forming a protective cage around the heart and lungs.' },
    { id: 'spine',   num: 3, name: 'Spine',    dot: [162, 175], desc: 'The vertebral column supporting the body and shielding the spinal cord.' },
    { id: 'pelvis',  num: 4, name: 'Pelvis',   dot: [130, 250], desc: 'The basin-shaped ring of bone connecting the spine to the legs and supporting the organs of the lower abdomen.' },
  ],
}

const LESSON_SYSTEMS = [
  {
    id: 'cardio', name: 'Cardiovascular', organ: 'heart', icon: 'heart',
    lessons: [
      {
        id: 'heart-flow', title: 'The Heart: Chambers & Blood Flow', minutes: 6, level: 'Foundational',
        steps: [
          { part: null, title: 'A pump with four rooms', body: 'The heart is a muscular pump about the size of your fist. It is divided into four chambers: two atria on top and two ventricles below. Drag the model to look around it.' },
          { part: 'rightAtrium', title: 'Blood comes back tired', body: 'Oxygen-poor blood returning from the body enters the right atrium. From here it drops into the right ventricle just below it.' },
          { part: 'rightVentricle', title: 'A trip to the lungs', body: 'The right ventricle pumps that blood to the lungs, where it releases carbon dioxide and picks up fresh oxygen.' },
          { part: 'leftVentricle', title: 'Out to the whole body', body: 'Oxygen-rich blood returns to the left side. The powerful left ventricle then pushes it through the aorta to every tissue in the body. You have followed one full loop — lesson complete!' },
        ],
      },
    ],
  },
  { id: 'resp', name: 'Respiratory', organ: 'lungs', icon: 'lungs', lessons: [ { id: 'resp-intro', title: 'How the Lungs Breathe', minutes: 5, level: 'Foundational', steps: [] } ] },
  { id: 'skel', name: 'Skeletal', organ: 'skeleton', icon: 'bone', lessons: [ { id: 'skel-intro', title: 'The Axial Skeleton', minutes: 7, level: 'Foundational', steps: [] } ] },
  { id: 'nerv', name: 'Nervous', organ: 'heart', icon: 'brain', lessons: [ { id: 'nerv-intro', title: 'The Central Nervous System', minutes: 8, level: 'Intermediate', steps: [] } ] },
  { id: 'dig', name: 'Digestive', organ: 'heart', icon: 'stomach', lessons: [ { id: 'dig-intro', title: 'From Mouth to Stomach', minutes: 6, level: 'Foundational', steps: [] } ] },
]

const QUIZ = {
  id: 'heart-basics', title: 'Heart Basics', organ: 'heart',
  questions: [
    { type: 'mcq', prompt: 'Which chamber pumps oxygen-rich blood to the entire body?', options: ['Left ventricle', 'Right ventricle', 'Left atrium', 'Right atrium'], answer: 0 },
    { type: 'mcq', prompt: 'The largest artery, carrying blood away from the heart, is the…', options: ['Vena cava', 'Aorta', 'Pulmonary vein', 'Coronary sinus'], answer: 1 },
    { type: 'label', prompt: 'Tap the Right Atrium on the model.', target: 'rightAtrium' },
    { type: 'mcq', prompt: 'Oxygen-poor blood returning from the body enters which chamber first?', options: ['Left atrium', 'Left ventricle', 'Right atrium', 'Aorta'], answer: 2 },
    { type: 'label', prompt: 'Tap the Left Ventricle — the heart’s strongest chamber.', target: 'leftVentricle' },
  ],
}

const INITIAL_DOWNLOADS = [
  { id: 'm-heart', label: 'Heart 3D Model',        size: 12.4, state: 'ready' },
  { id: 'm-cardio', label: 'Cardiovascular Lessons', size: 4.3,  state: 'ready' },
  { id: 'm-quiz',  label: 'Quiz Pack: Heart Basics', size: 1.2, state: 'ready' },
  { id: 'm-lungs', label: 'Lungs 3D Model',        size: 9.1,  state: 'needed' },
  { id: 'm-skel',  label: 'Skeleton 3D Model',     size: 22.7, state: 'needed' },
  { id: 'm-resp',  label: 'Respiratory Lessons',   size: 3.8,  state: 'needed' },
]

const INITIAL_STUDENTS = [
  { id: 's1', name: 'Amara Njeri',    prog: 82, quiz: 91, active: 'Today',      assigned: ['Heart 3D Model'] },
  { id: 's2', name: 'Kwame Mensah',   prog: 64, quiz: 78, active: 'Today',      assigned: [] },
  { id: 's3', name: 'Fatima Diallo',  prog: 48, quiz: 55, active: 'Yesterday',  assigned: ['Heart Basics Quiz'] },
  { id: 's4', name: 'Blessing Okoro', prog: 95, quiz: 88, active: '2 days ago', assigned: [] },
  { id: 's5', name: 'Thabo Dlamini',  prog: 30, quiz: 42, active: '4 days ago', assigned: [] },
  { id: 's6', name: 'Zainab Aliyu',   prog: 71, quiz: 83, active: 'Today',      assigned: ['Cardiovascular Lessons'] },
]

const ASSIGNABLE = ['Heart 3D Model', 'Cardiovascular Lessons', 'Heart Basics Quiz', 'Lungs 3D Model', 'Skeleton 3D Model']

/* --------------------------- SVG ORGAN MODELS --------------------------- */
// Each model renders into a 0 0 260 300 viewBox. Regions are clickable and
// highlight when selected. Hotspot dots are drawn by the viewer on top.

function partFill(id, selected, highlight) {
  if (selected === id) return 'rgba(85,124,130,.34)'
  if (highlight === id) return 'rgba(85,124,130,.16)'
  return 'transparent'
}
function partStroke(id, selected) {
  return selected === id ? 'var(--accent)' : 'transparent'
}

function HeartModel({ selected, highlight, onPick }) {
  const reg = (id, d, isEllipse) => {
    const common = {
      onClick: (e) => { e.stopPropagation(); onPick && onPick(id) },
      style: { cursor: onPick ? 'pointer' : 'default', transition: 'fill .18s' },
      fill: partFill(id, selected, highlight),
      stroke: partStroke(id, selected), strokeWidth: 2.5,
    }
    return isEllipse ? <ellipse {...isEllipse} {...common} /> : <path d={d} {...common} />
  }
  return (
    <>
      <defs>
        <linearGradient id="hg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#CBA7A0" /><stop offset="1" stopColor="#AC8177" />
        </linearGradient>
        <linearGradient id="hv" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#D8BDB4" /><stop offset="1" stopColor="#C09C92" />
        </linearGradient>
      </defs>
      {/* great vessels */}
      <path d="M150,120 C150,66 150,44 128,36 C104,28 92,54 96,92" fill="none" stroke="url(#hv)" strokeWidth="20" strokeLinecap="round" />
      <path d="M120,120 C120,80 116,58 100,52" fill="none" stroke="#C6A79E" strokeWidth="15" strokeLinecap="round" />
      {/* atria */}
      <ellipse cx="92" cy="120" rx="46" ry="42" fill="url(#hg)" />
      <ellipse cx="176" cy="114" rx="42" ry="39" fill="url(#hg)" />
      {/* ventricle mass */}
      <path d="M58,150 C46,205 78,255 118,276 C120,235 118,175 112,150 C96,138 74,138 58,150 Z" fill="url(#hg)" />
      <path d="M112,150 C118,175 120,235 118,276 C164,252 200,205 206,158 C188,140 132,138 112,150 Z" fill="url(#hg)" />
      {/* subtle groove + coronary line */}
      <path d="M116,150 C120,190 118,235 118,272" fill="none" stroke="#9A756B" strokeWidth="3" opacity=".55" />
      <path d="M70,175 C110,168 150,170 190,182" fill="none" stroke="#9A756B" strokeWidth="3" opacity=".4" />
      {/* clickable regions (transparent overlays) */}
      {reg('aorta', 'M150,120 C150,66 150,44 128,36 C104,28 92,54 96,92 L120,110 C120,80 130,60 138,54 C150,60 150,96 150,120 Z')}
      {reg('rightAtrium', null, { cx: 92, cy: 120, rx: 46, ry: 42 })}
      {reg('leftAtrium', null, { cx: 176, cy: 114, rx: 42, ry: 39 })}
      {reg('rightVentricle', 'M58,150 C46,205 78,255 118,276 C120,235 118,175 112,150 C96,138 74,138 58,150 Z')}
      {reg('leftVentricle', 'M112,150 C118,175 120,235 118,276 C164,252 200,205 206,158 C188,140 132,138 112,150 Z')}
    </>
  )
}

function LungsModel({ selected, highlight, onPick }) {
  const common = (id) => ({
    onClick: (e) => { e.stopPropagation(); onPick && onPick(id) },
    style: { cursor: onPick ? 'pointer' : 'default', transition: 'fill .18s' },
    fill: partFill(id, selected, highlight), stroke: partStroke(id, selected), strokeWidth: 2.5,
  })
  return (
    <>
      <defs>
        <linearGradient id="lg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#C7A9A3" /><stop offset="1" stopColor="#B08D85" />
        </linearGradient>
      </defs>
      {/* trachea + bronchi */}
      <path d="M130,26 L130,96 M130,96 C130,110 104,118 92,132 M130,96 C130,110 156,118 168,132" fill="none" stroke="#CBB0A9" strokeWidth="12" strokeLinecap="round" />
      {/* lungs */}
      <path d="M120,120 C96,116 72,126 62,160 C52,196 58,238 82,258 C104,272 118,250 120,214 Z" fill="url(#lg)" />
      <path d="M140,120 C164,116 188,126 198,160 C208,196 202,238 178,258 C156,272 142,250 140,214 Z" fill="url(#lg)" />
      {/* clickable */}
      <rect x="122" y="26" width="16" height="74" rx="8" {...common('trachea')} />
      <rect x="90" y="96" width="80" height="30" rx="14" {...common('bronchi')} />
      <path d="M120,120 C96,116 72,126 62,160 C52,196 58,238 82,258 C104,272 118,250 120,214 Z" {...common('rightLung')} />
      <path d="M140,120 C164,116 188,126 198,160 C208,196 202,238 178,258 C156,272 142,250 140,214 Z" {...common('leftLung')} />
    </>
  )
}

function SkeletonModel({ selected, highlight, onPick }) {
  const props = (id) => ({
    onClick: (e) => { e.stopPropagation(); onPick && onPick(id) },
    style: { cursor: onPick ? 'pointer' : 'default', transition: 'fill .18s' },
    fill: selected === id ? 'rgba(85,124,130,.30)' : '#EAE4D8',
    stroke: selected === id ? 'var(--accent)' : '#B9AE9B', strokeWidth: selected === id ? 2.5 : 1.5,
  })
  return (
    <>
      {/* skull */}
      <g {...props('skull')}>
        <ellipse cx="130" cy="46" rx="26" ry="30" />
        <rect x="118" y="70" width="24" height="14" rx="5" />
      </g>
      {/* spine */}
      <g {...props('spine')}>
        {[...Array(7)].map((_, i) => <rect key={i} x="124" y={92 + i * 16} width="12" height="11" rx="4" />)}
      </g>
      {/* ribcage */}
      <g {...props('ribcage')} fill="none" strokeWidth="4">
        {[...Array(5)].map((_, i) => (
          <g key={i}>
            <path d={`M124,${102 + i * 15} C96,${104 + i * 15} 80,${120 + i * 12} 84,${150 + i * 6}`} />
            <path d={`M136,${102 + i * 15} C164,${104 + i * 15} 180,${120 + i * 12} 176,${150 + i * 6}`} />
          </g>
        ))}
      </g>
      {/* pelvis */}
      <g {...props('pelvis')}>
        <path d="M96,236 C96,264 118,278 130,278 C142,278 164,264 164,236 C164,224 148,222 130,232 C112,222 96,224 96,236 Z" />
      </g>
    </>
  )
}

const MODELS = { heart: HeartModel, lungs: LungsModel, skeleton: SkeletonModel }

/* ------------------------------ PRIMITIVES ------------------------------ */

function Progress({ value, tone = 'accent', height = 8 }) {
  const bg = tone === 'accent' ? 'var(--accent)' : tone === 'ok' ? 'var(--ok)' : 'var(--sand-2)'
  return (
    <div style={{ background: 'var(--sand)', borderRadius: 999, height, overflow: 'hidden' }}>
      <div style={{ width: `${Math.max(0, Math.min(100, value))}%`, height: '100%', background: bg, borderRadius: 999, transition: 'width .5s ease' }} />
    </div>
  )
}

function Icon({ name, size = 22, color = 'currentColor', stroke = 2 }) {
  const p = { fill: 'none', stroke: color, strokeWidth: stroke, strokeLinecap: 'round', strokeLinejoin: 'round' }
  const paths = {
    scan: <><path d="M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2" {...p} /><path d="M4 12h16" {...p} /></>,
    learn: <><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z" {...p} /><path d="M4 20.5A2.5 2.5 0 0 1 6.5 18H20" {...p} /></>,
    quiz: <><circle cx="12" cy="12" r="9" {...p} /><path d="M9.5 9.2a2.6 2.6 0 0 1 5 .8c0 1.7-2.5 2-2.5 3.5" {...p} /><circle cx="12" cy="17" r=".6" fill={color} stroke="none" /></>,
    profile: <><circle cx="12" cy="8" r="4" {...p} /><path d="M4 21c0-4 3.6-6 8-6s8 2 8 6" {...p} /></>,
    board: <><rect x="3" y="4" width="18" height="16" rx="2" {...p} /><path d="M7 15v-3M11.5 15V9M16 15v-5" {...p} /></>,
    heart: <path d="M12 20s-7-4.6-9.2-9C1.4 8 3 5 6 5c2 0 3.2 1.4 4 2.6C10.8 6.4 12 5 14 5c3 0 4.6 3 3.2 6-2.2 4.4-9.2 9-9.2 9z" {...p} />,
    lungs: <><path d="M12 4v9" {...p} /><path d="M12 8c-1 2-2 2-2 4M12 8c1 2 2 2 2 4" {...p} /><path d="M8 12c-2 0-3 2-3 4.5S6 21 8 20c1-.5 1-2 1-4z" {...p} /><path d="M16 12c2 0 3 2 3 4.5S18 21 16 20c-1-.5-1-2-1-4z" {...p} /></>,
    bone: <path d="M7 17l10-10M7 17a2 2 0 1 1-2-2 2 2 0 1 1 2-2m10 10a2 2 0 1 0 2-2 2 2 0 1 0-2-2" {...p} />,
    brain: <path d="M9 4a3 3 0 0 0-3 3 3 3 0 0 0-1 5 3 3 0 0 0 2 4 3 3 0 0 0 5 1V4.5A2.5 2.5 0 0 0 9 4zM15 4a3 3 0 0 1 3 3 3 3 0 0 1 1 5 3 3 0 0 1-2 4 3 3 0 0 1-5 1" {...p} />,
    stomach: <path d="M14 4v3a4 4 0 0 0 4 4c0 5-3 9-7 9s-6-3-6-6 2-5 4-5 3 1 3 3" {...p} />,
    play: <path d="M7 5v14l12-7z" fill={color} stroke="none" />,
    stop: <rect x="6" y="6" width="12" height="12" rx="2" fill={color} stroke="none" />,
    download: <><path d="M12 4v10m0 0l-4-4m4 4l4-4" {...p} /><path d="M5 19h14" {...p} /></>,
    check: <path d="M5 12.5l4 4 10-11" {...p} />,
    rotate: <><path d="M4 12a8 8 0 1 1 2.3 5.6" {...p} /><path d="M4 20v-4h4" {...p} /></>,
    reset: <><path d="M4 4v5h5" {...p} /><path d="M4 9a8 8 0 1 1-1 4" {...p} /></>,
    back: <path d="M15 5l-7 7 7 7" {...p} />,
    close: <path d="M6 6l12 12M18 6L6 18" {...p} />,
    sound: <><path d="M4 9v6h4l5 4V5L8 9z" {...p} /><path d="M16 9a3 3 0 0 1 0 6M18.5 7a6 6 0 0 1 0 10" {...p} /></>,
    plus: <path d="M12 5v14M5 12h14" {...p} />,
    wifi: <><path d="M2 8.5a15 15 0 0 1 20 0M5 12a10 10 0 0 1 14 0M8 15.5a5 5 0 0 1 8 0" {...p} /><circle cx="12" cy="19" r=".6" fill={color} stroke="none" /></>,
  }
  return <svg width={size} height={size} viewBox="0 0 24 24">{paths[name] || null}</svg>
}

/* ============================== ORGAN VIEWER ============================= */

function OrganViewer({ organId, embedded = false, restrictTo, onCorrectPick, promptText }) {
  const parts = ORGAN_PARTS[organId] || ORGAN_PARTS.heart
  const Model = MODELS[organId] || HeartModel
  const [rotY, setRotY] = useState(-12)
  const [rotX, setRotX] = useState(6)
  const [zoom, setZoom] = useState(embedded ? 1 : 1.05)
  const [selected, setSelected] = useState(null)
  const [narrating, setNarrating] = useState(false)
  const drag = useRef(null)
  const stageRef = useRef(null)

  const selPart = parts.find((p) => p.id === selected) || null

  const speak = useCallback((text) => {
    if (typeof window === 'undefined' || !window.speechSynthesis) return false
    window.speechSynthesis.cancel()
    const u = new SpeechSynthesisUtterance(text)
    u.rate = 0.96; u.pitch = 1
    u.onend = () => setNarrating(false)
    u.onerror = () => setNarrating(false)
    window.speechSynthesis.speak(u)
    return true
  }, [])

  useEffect(() => () => { if (window.speechSynthesis) window.speechSynthesis.cancel() }, [])

  const toggleNarration = () => {
    if (narrating) { if (window.speechSynthesis) window.speechSynthesis.cancel(); setNarrating(false); return }
    const text = selPart
      ? `${selPart.name}. ${selPart.desc}`
      : `This is a model of the ${ORGAN_META[organId].name.toLowerCase()}. Tap any highlighted part to learn what it does.`
    setNarrating(true)
    speak(text)
  }

  const pick = (id) => {
    if (restrictTo) {
      // quiz label mode
      onCorrectPick && onCorrectPick(id)
      setSelected(id)
      return
    }
    setSelected((cur) => (cur === id ? null : id))
    if (narrating && window.speechSynthesis) { window.speechSynthesis.cancel(); setNarrating(false) }
  }

  // drag to rotate
  const onDown = (e) => {
    const pt = e.touches ? e.touches[0] : e
    drag.current = { x: pt.clientX, y: pt.clientY, ry: rotY, rx: rotX }
  }
  const onMove = (e) => {
    if (!drag.current) return
    const pt = e.touches ? e.touches[0] : e
    const dx = pt.clientX - drag.current.x
    const dy = pt.clientY - drag.current.y
    setRotY(drag.current.ry + dx * 0.6)
    setRotX(Math.max(-32, Math.min(32, drag.current.rx - dy * 0.35)))
  }
  const onUp = () => { drag.current = null }

  useEffect(() => {
    if (embedded) return
    const up = () => onUp()
    window.addEventListener('mouseup', up); window.addEventListener('touchend', up)
    return () => { window.removeEventListener('mouseup', up); window.removeEventListener('touchend', up) }
  }, [embedded])

  const stageH = embedded ? 210 : 300

  return (
    <div style={{ width: '100%' }}>
      {/* AR-style stage */}
      <div
        ref={stageRef}
        onMouseDown={onDown} onMouseMove={onMove}
        onTouchStart={onDown} onTouchMove={onMove}
        style={{
          position: 'relative', height: stageH, borderRadius: 'var(--radius)',
          background: 'radial-gradient(120% 90% at 50% 20%, #FBF9F5 0%, #EDE7DC 70%, #E4DCCE 100%)',
          border: '1px solid var(--border)', overflow: 'hidden',
          touchAction: 'none', cursor: drag.current ? 'grabbing' : 'grab', userSelect: 'none',
        }}
      >
        {/* AR reticle corners */}
        {!embedded && [[10, 10, 'nw'], [10, 10, 'ne'], [10, 10, 'sw'], [10, 10, 'se']].map((c, i) => {
          const pos = ['nw', 'ne', 'sw', 'se'][i]
          const s = { position: 'absolute', width: 22, height: 22, borderColor: 'var(--accent)', opacity: .5 }
          const b = '2px solid'
          const style = {
            nw: { top: 12, left: 12, borderTop: b, borderLeft: b, borderTopLeftRadius: 6 },
            ne: { top: 12, right: 12, borderTop: b, borderRight: b, borderTopRightRadius: 6 },
            sw: { bottom: 12, left: 12, borderBottom: b, borderLeft: b, borderBottomLeftRadius: 6 },
            se: { bottom: 12, right: 12, borderBottom: b, borderRight: b, borderBottomRightRadius: 6 },
          }[pos]
          return <div key={i} style={{ ...s, ...style }} />
        })}
        {!embedded && (
          <div style={{ position: 'absolute', top: 14, left: '50%', transform: 'translateX(-50%)', fontSize: 11, letterSpacing: '.14em', color: 'var(--accent-dark)', fontWeight: 700, opacity: .7 }}>
            AR ANCHOR · LOCKED
          </div>
        )}

        {/* the model */}
        <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', perspective: 700 }}>
          <div style={{ transform: `rotateX(${rotX}deg) rotateY(${rotY}deg) scale(${zoom})`, transformStyle: 'preserve-3d', transition: drag.current ? 'none' : 'transform .12s', filter: 'drop-shadow(0 12px 14px rgba(44,42,38,.18))' }}>
            <svg width={embedded ? 190 : 230} height={embedded ? 190 : 250} viewBox="0 0 260 300" style={{ overflow: 'visible' }}>
              <Model selected={selected} onPick={pick} />
              {/* hotspot dots */}
              {parts.map((pp) => {
                const isSel = selected === pp.id
                const isTarget = restrictTo === pp.id
                return (
                  <g key={pp.id} onClick={(e) => { e.stopPropagation(); pick(pp.id) }} style={{ cursor: 'pointer' }}>
                    {(isSel || (restrictTo && !embedded)) && (
                      <circle cx={pp.dot[0]} cy={pp.dot[1]} r="11" fill="none" stroke="var(--accent)" strokeWidth="2" style={{ transformOrigin: 'center', animation: 'ping 1.6s ease-out infinite' }} />
                    )}
                    <circle cx={pp.dot[0]} cy={pp.dot[1]} r="11" fill={isSel ? 'var(--accent)' : '#fff'} stroke="var(--accent)" strokeWidth="2" />
                    <text x={pp.dot[0]} y={pp.dot[1] + 4} textAnchor="middle" fontSize="12" fontWeight="700" fill={isSel ? '#fff' : 'var(--accent-dark)'}>{pp.num}</text>
                  </g>
                )
              })}
            </svg>
          </div>
        </div>

        {/* zoom badge */}
        {!embedded && (
          <div style={{ position: 'absolute', bottom: 12, right: 14, fontSize: 12, color: 'var(--muted)', background: 'rgba(255,255,255,.7)', padding: '3px 8px', borderRadius: 999 }}>
            {Math.round(zoom * 100)}%
          </div>
        )}
        {restrictTo && promptText && (
          <div style={{ position: 'absolute', bottom: 12, left: 14, right: 14, textAlign: 'center', fontSize: 13, color: 'var(--accent-dark)', fontWeight: 600, background: 'rgba(255,255,255,.72)', padding: '6px 10px', borderRadius: 999 }}>
            {promptText}
          </div>
        )}
      </div>

      {!embedded && !restrictTo && (
        <>
          {/* controls */}
          <div style={{ display: 'flex', gap: 8, marginTop: 12, alignItems: 'center' }}>
            <IconBtn label="Rotate left" onClick={() => setRotY((r) => r - 24)}><span style={{ transform: 'scaleX(-1)', display: 'inline-flex' }}><Icon name="rotate" size={20} /></span></IconBtn>
            <IconBtn label="Rotate right" onClick={() => setRotY((r) => r + 24)}><Icon name="rotate" size={20} /></IconBtn>
            <IconBtn label="Reset view" onClick={() => { setRotY(-12); setRotX(6); setZoom(1.05) }}><Icon name="reset" size={20} /></IconBtn>
            <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 8, marginLeft: 4 }}>
              <span style={{ fontSize: 12, color: 'var(--muted)', fontWeight: 600 }}>Zoom</span>
              <input type="range" min="0.7" max="1.9" step="0.01" value={zoom} onChange={(e) => setZoom(parseFloat(e.target.value))} aria-label="Zoom" />
            </div>
          </div>

          {/* info panel */}
          <div style={{ marginTop: 12 }}>
            {selPart ? (
              <div style={{ background: 'var(--accent-soft)', border: '1px solid #CFE0E0', borderRadius: 'var(--radius)', padding: 14, animation: 'fadeUp .25s ease' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ width: 24, height: 24, borderRadius: '50%', background: 'var(--accent)', color: '#fff', fontSize: 13, fontWeight: 700, display: 'grid', placeItems: 'center' }}>{selPart.num}</span>
                    <h3 style={{ fontSize: 16, color: 'var(--accent-dark)' }}>{selPart.name}</h3>
                  </div>
                  <button onClick={() => setSelected(null)} aria-label="Close" style={{ color: 'var(--muted)', display: 'flex' }}><Icon name="close" size={18} /></button>
                </div>
                <p style={{ marginTop: 8, fontSize: 14, color: 'var(--text)' }}>{selPart.desc}</p>
                <button onClick={toggleNarration} style={{ marginTop: 12, display: 'inline-flex', alignItems: 'center', gap: 8, background: 'var(--accent)', color: '#fff', padding: '9px 14px', borderRadius: 999, fontWeight: 600, fontSize: 14 }}>
                  <Icon name={narrating ? 'stop' : 'sound'} size={18} color="#fff" />
                  {narrating ? 'Stop narration' : 'Play narration'}
                </button>
                {narrating && <span style={{ marginLeft: 10, fontSize: 12, color: 'var(--accent-dark)', animation: 'pulse 1.2s infinite' }}>● speaking…</span>}
              </div>
            ) : (
              <div style={{ textAlign: 'center', color: 'var(--muted)', fontSize: 14, padding: '10px 8px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, flexWrap: 'wrap' }}>
                <span>Tap a numbered point to explore · drag to rotate</span>
                <button onClick={toggleNarration} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: 'var(--accent-dark)', fontWeight: 600 }}>
                  <Icon name={narrating ? 'stop' : 'sound'} size={16} /> {narrating ? 'Stop' : 'Overview'}
                </button>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  )
}

function IconBtn({ children, onClick, label, active }) {
  return (
    <button onClick={onClick} aria-label={label} style={{
      width: 44, height: 44, borderRadius: 12, display: 'grid', placeItems: 'center',
      background: active ? 'var(--accent)' : 'var(--surface)', color: active ? '#fff' : 'var(--text)',
      border: '1px solid var(--border)', boxShadow: 'var(--shadow-sm)',
    }}>{children}</button>
  )
}

/* ============================== SCAN SCREEN ============================= */

function ScanScreen() {
  const [phase, setPhase] = useState('pick') // pick | detecting | view
  const [organId, setOrganId] = useState(null)

  const startScan = (id) => {
    setOrganId(id); setPhase('detecting')
    setTimeout(() => setPhase('view'), 2100)
  }

  if (phase === 'view') {
    const meta = ORGAN_META[organId]
    return (
      <Screen>
        <button onClick={() => setPhase('pick')} style={backBtn}><Icon name="back" size={18} /> Scan another</button>
        <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', margin: '4px 2px 12px' }}>
          <h1 style={{ fontSize: 24 }}>{meta.name}</h1>
          <span style={{ fontSize: 12, color: 'var(--ok)', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 5 }}><Icon name="check" size={16} color="var(--ok)" /> Detected</span>
        </div>
        <OrganViewer organId={organId} />
      </Screen>
    )
  }

  if (phase === 'detecting') {
    const meta = ORGAN_META[organId]
    return (
      <Screen>
        <div style={{ height: 360, borderRadius: 'var(--radius)', border: '1px solid var(--border)', position: 'relative', overflow: 'hidden', background: 'linear-gradient(160deg,#3E5F64,#2C4448)', display: 'grid', placeItems: 'center' }}>
          {/* scan grid + line */}
          <div style={{ position: 'absolute', inset: 0, backgroundImage: 'linear-gradient(rgba(255,255,255,.06) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.06) 1px,transparent 1px)', backgroundSize: '26px 26px' }} />
          <div style={{ position: 'absolute', left: 0, right: 0, height: 3, background: 'linear-gradient(90deg,transparent,#9FE6E0,transparent)', boxShadow: '0 0 16px #7FD6CE', animation: 'sheen 1.6s linear infinite', top: '46%' }} />
          <div style={{ textAlign: 'center', color: '#EAF4F3', zIndex: 2 }}>
            <div style={{ width: 60, height: 60, margin: '0 auto 16px', border: '3px solid rgba(255,255,255,.25)', borderTopColor: '#9FE6E0', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
            <div style={{ fontSize: 18, fontWeight: 700, letterSpacing: '.02em' }}>Detecting diagram…</div>
            <div style={{ fontSize: 13, opacity: .8, marginTop: 6 }}>Aligning AR anchor to the {meta.name} chart</div>
          </div>
        </div>
      </Screen>
    )
  }

  return (
    <Screen>
      <h1 style={{ fontSize: 26, marginBottom: 4 }}>Scan a diagram</h1>
      <p style={{ color: 'var(--muted)', marginBottom: 16, fontSize: 15 }}>
        In the real app you point your camera at a printed anatomy chart. Here, <b>tap the viewfinder</b> to
        simulate a scan — or pick a specific chart from the list.
      </p>

      {/* tappable faux camera viewfinder — simulates pointing at the Heart chart */}
      <button onClick={() => startScan('heart')} aria-label="Tap to scan the chart in view" style={{
        position: 'relative', width: '100%', borderRadius: 'var(--radius)', border: '1px solid var(--border)',
        background: 'linear-gradient(160deg,#3E5F64,#2C4448)', height: 168, marginBottom: 22, overflow: 'hidden',
        display: 'grid', placeItems: 'center', boxShadow: 'var(--shadow)', cursor: 'pointer',
      }}>
        <div style={{ position: 'absolute', inset: 0, backgroundImage: 'linear-gradient(rgba(255,255,255,.06) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.06) 1px,transparent 1px)', backgroundSize: '24px 24px' }} />
        <div style={{ position: 'absolute', left: 0, right: 0, top: '50%', height: 2, background: 'linear-gradient(90deg,transparent,#9FE6E0,transparent)', boxShadow: '0 0 14px #7FD6CE', animation: 'sheen 2.2s linear infinite' }} />
        {/* reticle corners */}
        {['nw', 'ne', 'sw', 'se'].map((c) => {
          const b = '2.5px solid #9FE6E0'
          const s = { nw: { top: 16, left: 16, borderTop: b, borderLeft: b }, ne: { top: 16, right: 16, borderTop: b, borderRight: b }, sw: { bottom: 16, left: 16, borderBottom: b, borderLeft: b }, se: { bottom: 16, right: 16, borderBottom: b, borderRight: b } }[c]
          return <div key={c} style={{ position: 'absolute', width: 26, height: 26, opacity: .85, ...s }} />
        })}
        <div style={{ textAlign: 'center', color: '#EAF4F3', zIndex: 2 }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: 'rgba(159,230,224,.15)', border: '1px solid rgba(159,230,224,.4)', padding: '8px 16px', borderRadius: 999, fontWeight: 700, fontSize: 15, animation: 'pulse 2s ease-in-out infinite' }}>
            <Icon name="scan" size={20} color="#EAF4F3" /> Tap to scan
          </div>
          <div style={{ fontSize: 12, opacity: .78, marginTop: 10 }}>Heart chart detected in frame</div>
        </div>
      </button>

      <div style={{ fontSize: 12, fontWeight: 700, letterSpacing: '.08em', color: 'var(--faint)', marginBottom: 10 }}>OR PICK A CHART TO SCAN</div>
      <div style={{ display: 'grid', gap: 12 }}>
        {Object.values(ORGAN_META).map((o) => (
          <button key={o.id} onClick={() => startScan(o.id)} style={{
            display: 'flex', alignItems: 'center', gap: 14, textAlign: 'left',
            background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius)',
            padding: 14, boxShadow: 'var(--shadow-sm)',
          }}>
            <div style={{ width: 56, height: 56, borderRadius: 12, background: 'var(--accent-soft)', display: 'grid', placeItems: 'center', flexShrink: 0 }}>
              <Icon name={o.id === 'heart' ? 'heart' : o.id === 'lungs' ? 'lungs' : 'bone'} size={28} color="var(--accent)" />
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 700, fontSize: 16 }}>{o.name} chart</div>
              <div style={{ fontSize: 13, color: 'var(--muted)' }}>{o.tagline}</div>
            </div>
            <span style={{ background: 'var(--accent)', color: '#fff', fontSize: 13, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 5, padding: '8px 14px', borderRadius: 999, flexShrink: 0 }}>Scan <Icon name="scan" size={16} color="#fff" /></span>
          </button>
        ))}
      </div>
    </Screen>
  )
}

/* ============================== LEARN SCREEN ============================ */

function LearnScreen({ completed, markComplete }) {
  const [openSystem, setOpenSystem] = useState(null)
  const [lesson, setLesson] = useState(null)

  if (lesson) {
    return <LessonView system={lesson.system} lesson={lesson.lesson} onExit={() => setLesson(null)} completed={completed} markComplete={markComplete} />
  }

  if (openSystem) {
    const sys = LESSON_SYSTEMS.find((s) => s.id === openSystem)
    return (
      <Screen>
        <button onClick={() => setOpenSystem(null)} style={backBtn}><Icon name="back" size={18} /> Systems</button>
        <h1 style={{ fontSize: 24, margin: '4px 0 14px' }}>{sys.name}</h1>
        <div style={{ display: 'grid', gap: 12 }}>
          {sys.lessons.map((l) => {
            const ready = l.steps.length > 0
            const done = completed.includes(l.id)
            return (
              <button key={l.id} disabled={!ready} onClick={() => ready && setLesson({ system: sys, lesson: l })} style={{
                textAlign: 'left', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: 16, opacity: ready ? 1 : .6, boxShadow: 'var(--shadow-sm)',
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--accent-dark)', background: 'var(--accent-soft)', padding: '2px 8px', borderRadius: 999 }}>{l.level}</span>
                  {done ? <span style={{ fontSize: 12, color: 'var(--ok)', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 4 }}><Icon name="check" size={15} color="var(--ok)" /> Complete</span>
                    : <span style={{ fontSize: 12, color: 'var(--muted)' }}>{l.minutes} min</span>}
                </div>
                <div style={{ fontWeight: 700, fontSize: 17, marginTop: 8 }}>{l.title}</div>
                <div style={{ fontSize: 13, color: 'var(--muted)', marginTop: 4 }}>{ready ? `${l.steps.length} interactive steps` : 'Coming soon — download required'}</div>
              </button>
            )
          })}
        </div>
      </Screen>
    )
  }

  return (
    <Screen>
      <h1 style={{ fontSize: 26, marginBottom: 4 }}>Learn</h1>
      <p style={{ color: 'var(--muted)', marginBottom: 18, fontSize: 15 }}>Browse lessons by body system. Each lesson steps through interactive organ views.</p>
      <div style={{ display: 'grid', gap: 12 }}>
        {LESSON_SYSTEMS.map((s) => {
          const total = s.lessons.length
          const done = s.lessons.filter((l) => completed.includes(l.id)).length
          return (
            <button key={s.id} onClick={() => setOpenSystem(s.id)} style={{
              display: 'flex', alignItems: 'center', gap: 14, textAlign: 'left',
              background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: 14, boxShadow: 'var(--shadow-sm)',
            }}>
              <div style={{ width: 52, height: 52, borderRadius: 12, background: 'var(--surface-2)', border: '1px solid var(--border)', display: 'grid', placeItems: 'center', flexShrink: 0 }}>
                <Icon name={s.icon} size={26} color="var(--accent)" />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 700, fontSize: 16 }}>{s.name}</div>
                <div style={{ fontSize: 13, color: 'var(--muted)' }}>{total} lesson{total > 1 ? 's' : ''} · {done}/{total} complete</div>
              </div>
              <Icon name="back" size={18} color="var(--faint)" />
            </button>
          )
        })}
      </div>
    </Screen>
  )
}

function LessonView({ system, lesson, onExit, completed, markComplete }) {
  const [step, setStep] = useState(0)
  const steps = lesson.steps
  const isLast = step === steps.length - 1
  const cur = steps[step]

  useEffect(() => { if (isLast && !completed.includes(lesson.id)) markComplete(lesson.id) }, [isLast, lesson.id, completed, markComplete])

  return (
    <Screen>
      <button onClick={onExit} style={backBtn}><Icon name="back" size={18} /> Exit lesson</button>
      <div style={{ margin: '4px 0 10px' }}>
        <div style={{ fontSize: 12, color: 'var(--muted)', fontWeight: 600 }}>{system.name} · Step {step + 1} of {steps.length}</div>
        <h1 style={{ fontSize: 20, marginTop: 2 }}>{lesson.title}</h1>
        <div style={{ marginTop: 10 }}><Progress value={((step + 1) / steps.length) * 100} /></div>
      </div>

      <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: 14, boxShadow: 'var(--shadow-sm)' }}>
        <LessonOrgan organId={system.organ} highlight={cur.part} />
        <h2 style={{ fontSize: 18, marginTop: 14 }}>{cur.title}</h2>
        <p style={{ fontSize: 15, color: 'var(--text)', marginTop: 6 }}>{cur.body}</p>
      </div>

      {isLast && (
        <div style={{ marginTop: 14, background: 'var(--ok-soft)', border: '1px solid #CFDDC9', borderRadius: 'var(--radius)', padding: 14, display: 'flex', alignItems: 'center', gap: 10 }}>
          <Icon name="check" size={22} color="var(--ok)" />
          <div><div style={{ fontWeight: 700, color: '#3E5A3A' }}>Lesson complete</div><div style={{ fontSize: 13, color: '#4E6A48' }}>Marked done automatically — great work.</div></div>
        </div>
      )}

      <div style={{ display: 'flex', gap: 10, marginTop: 16 }}>
        <button onClick={() => setStep((s) => Math.max(0, s - 1))} disabled={step === 0} style={{ ...btnGhost, flex: 1, opacity: step === 0 ? .5 : 1 }}>Back</button>
        {isLast
          ? <button onClick={onExit} style={{ ...btnPrimary, flex: 1 }}>Finish</button>
          : <button onClick={() => setStep((s) => s + 1)} style={{ ...btnPrimary, flex: 1 }}>Next</button>}
      </div>
    </Screen>
  )
}

// A lighter embedded viewer for lessons: shows organ with the step's part highlighted.
function LessonOrgan({ organId, highlight }) {
  const Model = MODELS[organId] || HeartModel
  const parts = ORGAN_PARTS[organId] || []
  const hp = parts.find((p) => p.id === highlight)
  const [rotY, setRotY] = useState(-10)
  return (
    <div>
      <div style={{ height: 200, borderRadius: 'var(--radius-sm)', background: 'radial-gradient(120% 90% at 50% 20%, #FBF9F5 0%, #EDE7DC 75%)', border: '1px solid var(--border)', display: 'grid', placeItems: 'center', perspective: 700, overflow: 'hidden' }}>
        <div style={{ transform: `rotateY(${rotY}deg)`, transition: 'transform .3s', filter: 'drop-shadow(0 8px 10px rgba(44,42,38,.16))' }}>
          <svg width="180" height="180" viewBox="0 0 260 300" style={{ overflow: 'visible' }}>
            <Model selected={highlight} highlight={highlight} onPick={null} />
            {hp && (
              <g>
                <circle cx={hp.dot[0]} cy={hp.dot[1]} r="11" fill="none" stroke="var(--accent)" strokeWidth="2" style={{ animation: 'ping 1.6s ease-out infinite' }} />
                <circle cx={hp.dot[0]} cy={hp.dot[1]} r="11" fill="var(--accent)" stroke="#fff" strokeWidth="2" />
                <text x={hp.dot[0]} y={hp.dot[1] + 4} textAnchor="middle" fontSize="12" fontWeight="700" fill="#fff">{hp.num}</text>
              </g>
            )}
          </svg>
        </div>
      </div>
      <div style={{ display: 'flex', gap: 8, marginTop: 8, justifyContent: 'center' }}>
        <IconBtn label="Rotate left" onClick={() => setRotY((r) => r - 30)}><span style={{ transform: 'scaleX(-1)', display: 'inline-flex' }}><Icon name="rotate" size={18} /></span></IconBtn>
        <IconBtn label="Rotate right" onClick={() => setRotY((r) => r + 30)}><Icon name="rotate" size={18} /></IconBtn>
        {hp && <div style={{ flex: 1, display: 'flex', alignItems: 'center', paddingLeft: 6, fontSize: 13, color: 'var(--accent-dark)', fontWeight: 600 }}>Highlighted: {hp.name}</div>}
      </div>
    </div>
  )
}

/* ============================== QUIZ SCREEN ============================= */

function QuizScreen() {
  const [phase, setPhase] = useState('intro') // intro | run | results
  const [idx, setIdx] = useState(0)
  const [answers, setAnswers] = useState([]) // {picked, correct}
  const [locked, setLocked] = useState(null) // current selection before confirm

  const q = QUIZ.questions[idx]

  const start = () => { setPhase('run'); setIdx(0); setAnswers([]); setLocked(null) }

  const submit = (picked, correct) => {
    const next = [...answers, { picked, correct }]
    setAnswers(next); setLocked(null)
    if (idx + 1 < QUIZ.questions.length) setTimeout(() => setIdx(idx + 1), 550)
    else setTimeout(() => setPhase('results'), 550)
  }

  if (phase === 'intro') {
    return (
      <Screen>
        <h1 style={{ fontSize: 26, marginBottom: 4 }}>Quiz</h1>
        <p style={{ color: 'var(--muted)', marginBottom: 18, fontSize: 15 }}>Test your understanding with multiple-choice and tap-the-label questions.</p>
        <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: 18, boxShadow: 'var(--shadow-sm)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ width: 52, height: 52, borderRadius: 12, background: 'var(--accent-soft)', display: 'grid', placeItems: 'center' }}><Icon name="heart" size={26} color="var(--accent)" /></div>
            <div><div style={{ fontWeight: 700, fontSize: 18 }}>{QUIZ.title}</div><div style={{ fontSize: 13, color: 'var(--muted)' }}>{QUIZ.questions.length} questions · mixed format</div></div>
          </div>
          <ul style={{ margin: '14px 0 0', paddingLeft: 18, color: 'var(--muted)', fontSize: 14 }}>
            <li>Multiple choice (4 options)</li>
            <li>Tap-the-part on the 3D model</li>
            <li>Instant feedback + final score</li>
          </ul>
          <button onClick={start} style={{ ...btnPrimary, width: '100%', marginTop: 16 }}>Start quiz</button>
        </div>
      </Screen>
    )
  }

  if (phase === 'results') {
    const correctCount = answers.filter((a) => a.correct).length
    const pct = Math.round((correctCount / QUIZ.questions.length) * 100)
    const pass = pct >= 60
    return (
      <Screen>
        <h1 style={{ fontSize: 24, marginBottom: 12 }}>Results</h1>
        <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: 20, textAlign: 'center', boxShadow: 'var(--shadow-sm)' }}>
          <div style={{ position: 'relative', width: 128, height: 128, margin: '0 auto' }}>
            <svg width="128" height="128" viewBox="0 0 128 128">
              <circle cx="64" cy="64" r="54" fill="none" stroke="var(--sand)" strokeWidth="12" />
              <circle cx="64" cy="64" r="54" fill="none" stroke={pass ? 'var(--ok)' : 'var(--danger)'} strokeWidth="12" strokeLinecap="round"
                strokeDasharray={2 * Math.PI * 54} strokeDashoffset={2 * Math.PI * 54 * (1 - pct / 100)} transform="rotate(-90 64 64)" style={{ transition: 'stroke-dashoffset .8s ease' }} />
              <text x="64" y="60" textAnchor="middle" fontSize="30" fontWeight="800" fill="var(--text)">{pct}%</text>
              <text x="64" y="80" textAnchor="middle" fontSize="12" fill="var(--muted)">{correctCount}/{QUIZ.questions.length} correct</text>
            </svg>
          </div>
          <div style={{ marginTop: 8, fontWeight: 700, fontSize: 18, color: pass ? 'var(--ok)' : 'var(--danger)' }}>{pass ? 'Well done!' : 'Keep practising'}</div>
        </div>

        <div style={{ fontSize: 12, fontWeight: 700, letterSpacing: '.08em', color: 'var(--faint)', margin: '18px 0 10px' }}>PER-QUESTION FEEDBACK</div>
        <div style={{ display: 'grid', gap: 10 }}>
          {QUIZ.questions.map((qq, i) => {
            const a = answers[i]
            const correctText = qq.type === 'mcq' ? qq.options[qq.answer] : ORGAN_PARTS[QUIZ.organ].find((p) => p.id === qq.target).name
            const yourText = qq.type === 'mcq' ? (a ? qq.options[a.picked] : '—') : (a && a.picked ? ORGAN_PARTS[QUIZ.organ].find((p) => p.id === a.picked)?.name : '—')
            return (
              <div key={i} style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderLeft: `4px solid ${a?.correct ? 'var(--ok)' : 'var(--danger)'}`, borderRadius: 'var(--radius-sm)', padding: 12 }}>
                <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
                  <Icon name={a?.correct ? 'check' : 'close'} size={18} color={a?.correct ? 'var(--ok)' : 'var(--danger)'} />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 14, fontWeight: 600 }}>{qq.prompt}</div>
                    <div style={{ fontSize: 13, color: 'var(--muted)', marginTop: 4 }}>Your answer: <b style={{ color: a?.correct ? 'var(--ok)' : 'var(--danger)' }}>{yourText}</b></div>
                    {!a?.correct && <div style={{ fontSize: 13, color: 'var(--muted)' }}>Correct: <b style={{ color: 'var(--text)' }}>{correctText}</b></div>}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
        <button onClick={start} style={{ ...btnPrimary, width: '100%', marginTop: 18 }}>Retry quiz</button>
        <button onClick={() => setPhase('intro')} style={{ ...btnGhost, width: '100%', marginTop: 10 }}>Back to overview</button>
      </Screen>
    )
  }

  // run
  return (
    <Screen>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
        <span style={{ fontSize: 13, color: 'var(--muted)', fontWeight: 600 }}>Question {idx + 1} of {QUIZ.questions.length}</span>
        <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--accent-dark)', background: 'var(--accent-soft)', padding: '3px 10px', borderRadius: 999 }}>{q.type === 'mcq' ? 'Multiple choice' : 'Tap the label'}</span>
      </div>
      <div style={{ marginBottom: 14 }}><Progress value={(idx / QUIZ.questions.length) * 100} /></div>
      <h2 style={{ fontSize: 19, marginBottom: 16 }}>{q.prompt}</h2>

      {q.type === 'mcq' ? (
        <div style={{ display: 'grid', gap: 10 }}>
          {q.options.map((opt, i) => {
            const isPicked = locked === i
            const showState = locked !== null
            const isAnswer = i === q.answer
            let bg = 'var(--surface)', bd = 'var(--border)', col = 'var(--text)'
            if (showState && isAnswer) { bg = 'var(--ok-soft)'; bd = 'var(--ok)'; col = '#3E5A3A' }
            else if (showState && isPicked && !isAnswer) { bg = 'var(--danger-soft)'; bd = 'var(--danger)'; col = 'var(--danger)' }
            return (
              <button key={i} disabled={showState} onClick={() => { setLocked(i); submit(i, isAnswer) }} style={{
                textAlign: 'left', padding: '15px 16px', borderRadius: 'var(--radius-sm)', background: bg,
                border: `1.5px solid ${bd}`, color: col, fontSize: 15, fontWeight: 600,
                display: 'flex', alignItems: 'center', gap: 12, minHeight: 54,
              }}>
                <span style={{ width: 26, height: 26, borderRadius: '50%', border: `1.5px solid ${showState && isAnswer ? 'var(--ok)' : 'var(--sand-2)'}`, display: 'grid', placeItems: 'center', fontSize: 13, flexShrink: 0 }}>{String.fromCharCode(65 + i)}</span>
                {opt}
              </button>
            )
          })}
        </div>
      ) : (
        <div>
          <OrganViewer organId={QUIZ.organ} restrictTo={locked === null ? q.target : null} promptText={locked === null ? 'Tap the correct part' : null}
            onCorrectPick={(picked) => { if (locked !== null) return; setLocked(picked); submit(picked, picked === q.target) }} />
          {locked !== null && (
            <div style={{ marginTop: 12, textAlign: 'center', fontWeight: 700, color: locked === q.target ? 'var(--ok)' : 'var(--danger)' }}>
              {locked === q.target ? 'Correct!' : `Not quite — that was the ${ORGAN_PARTS[QUIZ.organ].find((p) => p.id === locked)?.name || 'wrong part'}.`}
            </div>
          )}
          <p style={{ textAlign: 'center', fontSize: 13, color: 'var(--muted)', marginTop: 8 }}>Tap the correct numbered point on the heart.</p>
        </div>
      )}
    </Screen>
  )
}

/* ============================ PROFILE SCREEN ============================ */

function ProfileScreen({ completed, onOpenInstructor }) {
  const [downloads, setDownloads] = useState(INITIAL_DOWNLOADS)
  const [progress, setProgress] = useState({}) // id -> pct while downloading

  const download = (id) => {
    setDownloads((d) => d.map((m) => (m.id === id ? { ...m, state: 'downloading' } : m)))
    let pct = 0
    const t = setInterval(() => {
      pct += Math.random() * 18 + 8
      if (pct >= 100) {
        clearInterval(t)
        setProgress((p) => ({ ...p, [id]: 100 }))
        setDownloads((d) => d.map((m) => (m.id === id ? { ...m, state: 'ready' } : m)))
        setProgress((p) => { const n = { ...p }; delete n[id]; return n })
      } else {
        setProgress((p) => ({ ...p, [id]: pct }))
      }
    }, 320)
  }

  const readyMB = downloads.filter((m) => m.state === 'ready').reduce((s, m) => s + m.size, 0)
  const totalLessons = LESSON_SYSTEMS.reduce((s, sys) => s + sys.lessons.filter((l) => l.steps.length).length, 0)

  return (
    <Screen>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 18 }}>
        <div style={{ width: 62, height: 62, borderRadius: '50%', background: 'var(--accent)', color: '#fff', display: 'grid', placeItems: 'center', fontSize: 24, fontWeight: 700 }}>AN</div>
        <div>
          <h1 style={{ fontSize: 22 }}>Amara Njeri</h1>
          <div style={{ fontSize: 13, color: 'var(--muted)' }}>BSc Nursing · Year 2 · Kigali</div>
        </div>
      </div>

      {/* progress summary */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 18 }}>
        <Stat label="Lessons done" value={`${completed.length}/${totalLessons}`} />
        <Stat label="Offline storage" value={`${readyMB.toFixed(1)} MB`} />
      </div>

      {/* offline / downloads */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, margin: '4px 0 10px' }}>
        <Icon name="wifi" size={18} color="var(--accent)" />
        <div style={{ fontSize: 12, fontWeight: 700, letterSpacing: '.08em', color: 'var(--faint)' }}>OFFLINE CONTENT</div>
      </div>
      <div style={{ display: 'grid', gap: 10 }}>
        {downloads.map((m) => {
          const dl = m.state === 'downloading'
          const pct = progress[m.id] || 0
          return (
            <div key={m.id} style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', padding: 12 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, fontSize: 15 }}>{m.label}</div>
                  <div style={{ fontSize: 12, color: 'var(--muted)' }}>{m.size} MB</div>
                </div>
                {m.state === 'ready' && <span style={{ fontSize: 12, color: 'var(--ok)', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 4 }}><Icon name="check" size={16} color="var(--ok)" /> Downloaded</span>}
                {m.state === 'needed' && <button onClick={() => download(m.id)} style={{ ...btnSmall, display: 'flex', alignItems: 'center', gap: 6 }}><Icon name="download" size={16} color="#fff" /> Download</button>}
                {dl && <span style={{ fontSize: 12, color: 'var(--accent-dark)', fontWeight: 700 }}>{Math.round(pct)}%</span>}
              </div>
              {dl && <div style={{ marginTop: 10 }}><Progress value={pct} height={6} /></div>}
            </div>
          )
        })}
      </div>

      <button onClick={onOpenInstructor} style={{ ...btnGhost, width: '100%', marginTop: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
        <Icon name="board" size={18} /> Switch to Instructor dashboard
      </button>
    </Screen>
  )
}

function Stat({ label, value }) {
  return (
    <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', padding: 14 }}>
      <div style={{ fontSize: 22, fontWeight: 800 }}>{value}</div>
      <div style={{ fontSize: 12, color: 'var(--muted)' }}>{label}</div>
    </div>
  )
}

/* ========================= INSTRUCTOR DASHBOARD ======================== */

function InstructorDashboard({ onBack }) {
  const [students, setStudents] = useState(INITIAL_STUDENTS)
  const [assignOpen, setAssignOpen] = useState(false)
  const [toast, setToast] = useState(null)

  const classProg = Math.round(students.reduce((s, st) => s + st.prog, 0) / students.length)
  const classQuiz = Math.round(students.reduce((s, st) => s + st.quiz, 0) / students.length)

  const doAssign = (module, targetId) => {
    if (targetId === 'ALL') {
      setStudents((ss) => ss.map((s) => (s.assigned.includes(module) ? s : { ...s, assigned: [...s.assigned, module] })))
      setToast(`Assigned "${module}" to the whole class`)
    } else {
      const st = students.find((s) => s.id === targetId)
      setStudents((ss) => ss.map((s) => (s.id === targetId && !s.assigned.includes(module) ? { ...s, assigned: [...s.assigned, module] } : s)))
      setToast(`Assigned "${module}" to ${st.name}`)
    }
    setAssignOpen(false)
    setTimeout(() => setToast(null), 2600)
  }

  return (
    <div style={{ minHeight: '100%', paddingBottom: 24 }}>
      <div style={{ background: 'var(--accent)', color: '#fff', padding: '16px 18px 20px', borderRadius: '0 0 22px 22px' }}>
        <button onClick={onBack} style={{ color: '#fff', display: 'flex', alignItems: 'center', gap: 6, fontSize: 14, opacity: .95, marginBottom: 10 }}><Icon name="back" size={18} color="#fff" /> Student app</button>
        <div style={{ fontSize: 12, letterSpacing: '.1em', opacity: .8, fontWeight: 700 }}>INSTRUCTOR</div>
        <h1 style={{ fontSize: 22 }}>Anatomy 201 · Section B</h1>
        <div style={{ fontSize: 13, opacity: .9 }}>{students.length} students</div>
        {/* class-wide bars */}
        <div style={{ marginTop: 16, display: 'grid', gap: 12 }}>
          <ClassBar label="Class completion" value={classProg} />
          <ClassBar label="Average quiz score" value={classQuiz} />
        </div>
      </div>

      <div style={{ padding: '16px 16px 0' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <div style={{ fontSize: 12, fontWeight: 700, letterSpacing: '.08em', color: 'var(--faint)' }}>STUDENT ROSTER</div>
          <button onClick={() => setAssignOpen(true)} style={{ ...btnSmall, display: 'flex', alignItems: 'center', gap: 6 }}><Icon name="plus" size={16} color="#fff" /> Assign module</button>
        </div>

        <div style={{ display: 'grid', gap: 10 }}>
          {students.map((s) => (
            <div key={s.id} style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: 14, boxShadow: 'var(--shadow-sm)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div style={{ width: 38, height: 38, borderRadius: '50%', background: 'var(--surface-2)', border: '1px solid var(--border)', display: 'grid', placeItems: 'center', fontWeight: 700, fontSize: 14, color: 'var(--accent-dark)' }}>{s.name.split(' ').map((n) => n[0]).join('')}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 700, fontSize: 15 }}>{s.name}</div>
                  <div style={{ fontSize: 12, color: 'var(--muted)' }}>Active {s.active}</div>
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginTop: 12 }}>
                <MiniBar label="Progress" value={s.prog} />
                <MiniBar label="Quiz avg" value={s.quiz} tone={s.quiz >= 60 ? 'ok' : 'accent'} />
              </div>
              {s.assigned.length > 0 && (
                <div style={{ marginTop: 10, display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {s.assigned.map((a) => <span key={a} style={{ fontSize: 11, fontWeight: 600, color: 'var(--accent-dark)', background: 'var(--accent-soft)', padding: '3px 8px', borderRadius: 999 }}>{a}</span>)}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {assignOpen && <AssignSheet students={students} onClose={() => setAssignOpen(false)} onAssign={doAssign} />}
      {toast && (
        <div style={{ position: 'fixed', bottom: 24, left: '50%', transform: 'translateX(-50%)', background: 'var(--text)', color: '#fff', padding: '12px 18px', borderRadius: 999, fontSize: 14, fontWeight: 600, boxShadow: 'var(--shadow)', zIndex: 50, display: 'flex', alignItems: 'center', gap: 8, animation: 'fadeUp .25s ease', maxWidth: 360 }}>
          <Icon name="check" size={18} color="#8FCB88" /> {toast}
        </div>
      )}
    </div>
  )
}

function ClassBar({ label, value }) {
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 5 }}>
        <span style={{ opacity: .95 }}>{label}</span><span style={{ fontWeight: 800 }}>{value}%</span>
      </div>
      <div style={{ background: 'rgba(255,255,255,.25)', borderRadius: 999, height: 8, overflow: 'hidden' }}>
        <div style={{ width: `${value}%`, height: '100%', background: '#fff', borderRadius: 999, transition: 'width .6s' }} />
      </div>
    </div>
  )
}

function MiniBar({ label, value, tone = 'accent' }) {
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'var(--muted)', marginBottom: 4 }}>
        <span>{label}</span><span style={{ fontWeight: 700, color: 'var(--text)' }}>{value}%</span>
      </div>
      <Progress value={value} tone={tone} height={7} />
    </div>
  )
}

function AssignSheet({ students, onClose, onAssign }) {
  const [module, setModule] = useState(ASSIGNABLE[0])
  const [target, setTarget] = useState('ALL')
  return (
    <div onClick={onClose} style={{ position: 'fixed', inset: 0, background: 'rgba(30,28,25,.42)', zIndex: 40, display: 'flex', alignItems: 'flex-end', justifyContent: 'center' }}>
      <div onClick={(e) => e.stopPropagation()} style={{ background: 'var(--bg)', width: '100%', maxWidth: 460, borderRadius: '22px 22px 0 0', padding: 20, animation: 'fadeUp .28s ease', maxHeight: '86%', overflowY: 'auto' }}>
        <div style={{ width: 40, height: 4, background: 'var(--sand-2)', borderRadius: 999, margin: '0 auto 16px' }} />
        <h2 style={{ fontSize: 20, marginBottom: 4 }}>Assign a module</h2>
        <p style={{ fontSize: 14, color: 'var(--muted)', marginBottom: 16 }}>Push content to a student or the whole class.</p>

        <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--faint)', letterSpacing: '.06em', marginBottom: 8 }}>MODULE</div>
        <div style={{ display: 'grid', gap: 8, marginBottom: 18 }}>
          {ASSIGNABLE.map((m) => (
            <button key={m} onClick={() => setModule(m)} style={{ textAlign: 'left', padding: '12px 14px', borderRadius: 'var(--radius-sm)', border: `1.5px solid ${module === m ? 'var(--accent)' : 'var(--border)'}`, background: module === m ? 'var(--accent-soft)' : 'var(--surface)', fontWeight: 600, fontSize: 14, color: module === m ? 'var(--accent-dark)' : 'var(--text)' }}>{m}</button>
          ))}
        </div>

        <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--faint)', letterSpacing: '.06em', marginBottom: 8 }}>ASSIGN TO</div>
        <select value={target} onChange={(e) => setTarget(e.target.value)} style={{ width: '100%', padding: '13px 14px', borderRadius: 'var(--radius-sm)', border: '1.5px solid var(--border)', background: 'var(--surface)', fontSize: 15, fontFamily: 'inherit', color: 'var(--text)', marginBottom: 20 }}>
          <option value="ALL">🎓 Whole class ({students.length} students)</option>
          {students.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>

        <button onClick={() => onAssign(module, target)} style={{ ...btnPrimary, width: '100%' }}>Assign now</button>
        <button onClick={onClose} style={{ ...btnGhost, width: '100%', marginTop: 10 }}>Cancel</button>
      </div>
    </div>
  )
}

/* ============================ LAYOUT / SHELL =========================== */

function Screen({ children }) {
  return <div style={{ padding: '18px 16px 24px', animation: 'fadeUp .22s ease' }}>{children}</div>
}

const btnPrimary = { background: 'var(--accent)', color: '#fff', padding: '14px 18px', borderRadius: 'var(--radius-sm)', fontWeight: 700, fontSize: 15, boxShadow: 'var(--shadow-sm)' }
const btnGhost = { background: 'var(--surface)', color: 'var(--text)', padding: '13px 18px', borderRadius: 'var(--radius-sm)', fontWeight: 600, fontSize: 15, border: '1px solid var(--border)' }
const btnSmall = { background: 'var(--accent)', color: '#fff', padding: '8px 14px', borderRadius: 999, fontWeight: 700, fontSize: 13 }
const backBtn = { display: 'flex', alignItems: 'center', gap: 5, color: 'var(--muted)', fontSize: 14, fontWeight: 600, marginBottom: 8 }

const NAV = [
  { id: 'scan', label: 'Scan', icon: 'scan' },
  { id: 'learn', label: 'Learn', icon: 'learn' },
  { id: 'quiz', label: 'Quiz', icon: 'quiz' },
  { id: 'profile', label: 'Profile', icon: 'profile' },
]

export default function App() {
  const [tab, setTab] = useState('scan')
  const [role, setRole] = useState('student') // student | instructor
  const [completed, setCompleted] = useState([])

  const markComplete = useCallback((id) => setCompleted((c) => (c.includes(id) ? c : [...c, id])), [])

  return (
    <div style={{ minHeight: '100vh', display: 'flex', justifyContent: 'center', background: '#d9d3ca', padding: '0' }}>
      {/* phone frame */}
      <div style={{ width: '100%', maxWidth: 460, background: 'var(--bg)', minHeight: '100vh', position: 'relative', boxShadow: '0 0 40px rgba(0,0,0,.12)', display: 'flex', flexDirection: 'column' }}>

        {role === 'instructor' ? (
          <div style={{ flex: 1 }}>
            <InstructorDashboard onBack={() => setRole('student')} />
          </div>
        ) : (
          <>
            {/* app header */}
            <header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 16px 10px', borderBottom: '1px solid var(--border)', background: 'var(--bg)', position: 'sticky', top: 0, zIndex: 20 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                <div style={{ width: 34, height: 34, borderRadius: 10, background: 'var(--accent)', display: 'grid', placeItems: 'center' }}>
                  <Icon name="scan" size={20} color="#fff" />
                </div>
                <div>
                  <div style={{ fontWeight: 800, fontSize: 18, letterSpacing: '-.01em' }}>MedAR</div>
                  <div style={{ fontSize: 10, color: 'var(--muted)', marginTop: -2, letterSpacing: '.04em' }}>ANATOMY IN YOUR HANDS</div>
                </div>
              </div>
              <span style={{ fontSize: 11, color: 'var(--ok)', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 5, background: 'var(--ok-soft)', padding: '4px 10px', borderRadius: 999 }}>
                <Icon name="wifi" size={14} color="var(--ok)" /> Offline ready
              </span>
            </header>

            {/* screen body */}
            <main style={{ flex: 1, overflowY: 'auto', paddingBottom: 78 }}>
              {tab === 'scan' && <ScanScreen />}
              {tab === 'learn' && <LearnScreen completed={completed} markComplete={markComplete} />}
              {tab === 'quiz' && <QuizScreen />}
              {tab === 'profile' && <ProfileScreen completed={completed} onOpenInstructor={() => setRole('instructor')} />}
            </main>

            {/* bottom nav */}
            <nav style={{ position: 'sticky', bottom: 0, display: 'flex', background: 'var(--surface)', borderTop: '1px solid var(--border)', boxShadow: '0 -2px 12px rgba(44,42,38,.05)', zIndex: 20 }}>
              {NAV.map((n) => {
                const active = tab === n.id
                return (
                  <button key={n.id} onClick={() => setTab(n.id)} style={{
                    flex: 1, padding: '10px 0 12px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3,
                    color: active ? 'var(--accent)' : 'var(--faint)',
                  }}>
                    <Icon name={n.icon} size={24} color={active ? 'var(--accent)' : 'var(--faint)'} stroke={active ? 2.4 : 2} />
                    <span style={{ fontSize: 11, fontWeight: active ? 700 : 500 }}>{n.label}</span>
                  </button>
                )
              })}
            </nav>
          </>
        )}
      </div>
    </div>
  )
}
