const autoDetect = document.getElementById('autoDetect');
const saveBtn = document.getElementById('saveBtn');
const toast = document.getElementById('toast');

document.addEventListener('DOMContentLoaded', async () => {
  const settings = await chrome.storage.sync.get(['autoDetect']);
  if (settings.autoDetect !== undefined) {
    autoDetect.checked = settings.autoDetect;
  }
});

saveBtn.addEventListener('click', async () => {
  await chrome.storage.sync.set({
    autoDetect: autoDetect.checked
  });
  

  toast.classList.remove('hidden');
  setTimeout(() => {
    toast.classList.add('hidden');
  }, 2000);
});