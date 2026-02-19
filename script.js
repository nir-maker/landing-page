const VISITS_KEY = 'landingPageVisits';
const FILES_KEY = 'landingPageFiles';
const LEADS_KEY = 'landingPageLeads';

const visitCountElement = document.querySelector('#visit-count');
const fileInput = document.querySelector('#file-input');
const downloadsList = document.querySelector('#downloads-list');
const interestForm = document.querySelector('#interest-form');
const formMessage = document.querySelector('#form-message');

function updateVisits() {
  const nextCount = Number(localStorage.getItem(VISITS_KEY) || 0) + 1;
  localStorage.setItem(VISITS_KEY, String(nextCount));
  visitCountElement.textContent = nextCount.toLocaleString('he-IL');
}

function getSavedFiles() {
  return JSON.parse(localStorage.getItem(FILES_KEY) || '[]');
}

function saveFiles(files) {
  localStorage.setItem(FILES_KEY, JSON.stringify(files));
}

function renderFiles() {
  const files = getSavedFiles();
  downloadsList.innerHTML = '';

  if (!files.length) {
    downloadsList.innerHTML = '<li>עדיין לא הועלו קבצים. העלו קובץ ראשון 👆</li>';
    return;
  }

  files.forEach((file) => {
    const item = document.createElement('li');
    item.className = 'download-item';

    const name = document.createElement('span');
    name.textContent = file.name;

    const download = document.createElement('a');
    download.href = file.dataUrl;
    download.download = file.name;
    download.textContent = 'הורדה';

    item.append(name, download);
    downloadsList.append(item);
  });
}

async function toDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('File read failed'));
    reader.readAsDataURL(file);
  });
}

fileInput.addEventListener('change', async (event) => {
  const uploaded = Array.from(event.target.files || []);
  if (!uploaded.length) return;

  const saved = getSavedFiles();

  for (const file of uploaded) {
    const dataUrl = await toDataUrl(file);
    saved.push({ name: file.name, dataUrl });
  }

  saveFiles(saved);
  renderFiles();
  fileInput.value = '';
});

interestForm.addEventListener('submit', (event) => {
  event.preventDefault();

  if (!interestForm.reportValidity()) {
    formMessage.textContent = 'נא למלא את כל שדות החובה.';
    return;
  }

  const formData = new FormData(interestForm);
  const lead = Object.fromEntries(formData.entries());
  lead.createdAt = new Date().toISOString();

  const leads = JSON.parse(localStorage.getItem(LEADS_KEY) || '[]');
  leads.push(lead);
  localStorage.setItem(LEADS_KEY, JSON.stringify(leads));

  interestForm.reset();
  formMessage.textContent = 'תודה! הפרטים נשמרו ונחזור אליכם בקרוב 💌';
});

updateVisits();
renderFiles();
