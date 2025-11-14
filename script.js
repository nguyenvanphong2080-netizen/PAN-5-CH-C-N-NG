// UI logic: chọn tối đa 2 chức năng, out sảnh nếu chọn quá.
// Các hành động đều là mô phỏng UI (không can thiệp game).

const menuButtons = Array.from(document.querySelectorAll('.menu-item'))
const selectedListEl = document.getElementById('selected-list')
const statusText = document.getElementById('status-text')
const logArea = document.getElementById('log-area')
const runBtn = document.getElementById('run-file')
const loader = document.getElementById('loader')
const progressBar = document.getElementById('progress-bar')
const progressText = document.getElementById('progress-text')
const openAppBtn = document.getElementById('open-app')
const outModal = document.getElementById('out-modal')
const modalOk = document.getElementById('modal-ok')

let selected = new Set()
let locked = false

function log(msg){
  const t = new Date().toLocaleTimeString()
  logArea.innerHTML = `<div><strong>[${t}]</strong> ${msg}</div>` + logArea.innerHTML
}

// Toggle selection with max 2 allowed
menuButtons.forEach(btn=>{
  btn.addEventListener('click', ()=>{
    if(locked) { log('Giao diện đang bị khoá, không thể thay đổi.'); return }
    const key = btn.dataset.key
    if(btn.classList.contains('active')){
      btn.classList.remove('active')
      selected.delete(key)
      updateSelectedUI()
      log(`Bỏ chọn: ${key}`)
    } else {
      // attempt to add
      if(selected.size >= 2){
        // user tries to select >2 => trigger Out sảnh
        triggerOutSanh()
        return
      }
      btn.classList.add('active')
      selected.add(key)
      updateSelectedUI()
      log(`Chọn: ${key}`)
    }
  })
})

function updateSelectedUI(){
  if(selected.size === 0) selectedListEl.textContent = 'Chưa có'
  else selectedListEl.textContent = Array.from(selected).join(' • ')
  statusText.textContent = `${selected.size} chức năng đang chọn`
}

// Out sảnh behaviour: show modal, lock UI, clear selection after timeout
function triggerOutSanh(){
  outModal.classList.remove('hidden')
  log('Đã chọn quá số lượng. Out sảnh.')
  locked = true
  // disable menu visually
  menuButtons.forEach(b => b.classList.add('disabled'))
  // after 4 seconds, clear selections and re-enable
  setTimeout(()=> {
    selected.clear()
    menuButtons.forEach(b => { b.classList.remove('active'); b.classList.remove('disabled') })
    updateSelectedUI()
    locked = false
    outModal.classList.add('hidden')
    log('Đã reset sau Out sảnh. Bạn có thể chọn lại.')
  }, 4000)
}

// Modal ok button (also closes and performs same action)
modalOk.addEventListener('click', ()=>{
  outModal.classList.add('hidden')
})

// Run file -> simulate loading
runBtn.addEventListener('click', ()=>{
  if(locked){ log('Không thể chạy file khi giao diện bị khoá.'); return }
  if(selected.size === 0){
    log('Không có chức năng nào được chọn để chạy file.')
    return
  }
  loader.style.display = 'flex'
  progressBar.style.width = '0%'
  progressText.textContent = '0%'
  runBtn.disabled = true
  openAppBtn.disabled = true
  log('Bắt đầu chạy file cho: ' + Array.from(selected).join(', '))
  // simulate progress
  let p = 0
  const timer = setInterval(()=>{
    p += Math.floor(Math.random()*12) + 4 // random progress bumps
    if(p >= 100) p = 100
    progressBar.style.width = p + '%'
    progressText.textContent = p + '%'
    if(p >= 100){
      clearInterval(timer)
      setTimeout(()=>{
        loader.style.display = 'none'
        runBtn.disabled = false
        openAppBtn.disabled = false
        log('Chạy file hoàn tất — Hoàn thành.')
        statusText.textContent = 'Hoàn tất chạy file'
      }, 700)
    }
  }, 250)
})

// Open app freefire:// attempt with fallback
openAppBtn.addEventListener('click', ()=>{
  if(locked){ log('Không thể mở app khi giao diện bị khoá.'); return }
  log('Người dùng nhấn Mở Free Fire (thử scheme)')
  const schemes = ['freefire://', 'garena-free-fire://', 'freefireth://']
  // try to open scheme
  let opened = false
  for(const s of schemes){
    // best-effort; some browsers block these navigation attempts
    try{ window.location = s; opened = true }catch(e){ /*ignore*/ }
  }
  // fallback to store after small delay
  setTimeout(()=>{
    const isAndroid = /Android/i.test(navigator.userAgent)
    const isIOS = /iPhone|iPad|iPod/i.test(navigator.userAgent)
    if(isAndroid){
      log('Chuyển hướng đến Play Store làm dự phòng.')
      window.location = 'https://play.google.com/store/apps/details?id=com.dts.freefireth'
    } else if(isIOS){
      log('Chuyển hướng đến App Store làm dự phòng.')
      window.location = 'https://apps.apple.com/app/id1300146617'
    } else {
      log('Thiết bị không xác định — mở trang Play Store.')
      window.open('https://play.google.com/store/apps/details?id=com.dts.freefireth', '_blank')
    }
  }, 1200)
})

// Extra toggles: apply settings locally and log
document.getElementById('no-vibrate').addEventListener('change', (e)=>{
  log('Không rung tâm: ' + (e.target.checked ? 'Bật' : 'Tắt'))
})
document.getElementById('pix-top').addEventListener('change', (e)=>{
  log('Pix lố đầu: ' + (e.target.checked ? 'Bật' : 'Tắt'))
})
document.getElementById('sensitivity').addEventListener('input', (e)=> {
  log('Sensitivity: ' + e.target.value)
})
document.getElementById('nhay').addEventListener('input', (e)=> {
  log('Nhạy: ' + e.target.value)
})
document.getElementById('bam').addEventListener('input', (e)=> {
  log('Bám đầu: ' + e.target.value)
})

// init
updateSelectedUI()
log('Giao diện sẵn sàng. Chọn tối đa 2 chức năng cùng lúc.')