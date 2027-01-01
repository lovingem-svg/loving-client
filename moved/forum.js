// Launchers up to 4.6.1 open this page as their forum, so it goes on to the new one by itself. Only somebody who asked a question in this browser stays for a moment:
// the private keys of their questions are kept here and the new website can't see them, so each question gets a link that takes its key along.
(function () {
  var NEW = 'https://lovingclient.com/support.html', keys = {};
  try { keys = JSON.parse(localStorage.getItem('loving-questions') || '{}') || {}; } catch (e) { /* private window */ }
  var mine = Object.keys(keys).filter(function (id) { return /^\d+$/.test(id) && /^[a-f0-9]{24}$/.test(keys[id]); });
  if (location.hash.length > 1 || !mine.length) return location.replace(NEW + location.hash);
  var box = document.getElementById('mine'), list = box.querySelector('ul');
  mine.forEach(function (id) { var li = document.createElement('li'), a = document.createElement('a'); a.href = NEW + '#' + id + '.' + keys[id]; a.textContent = 'Question ' + id; li.appendChild(a); list.appendChild(li); });
  box.hidden = false;
})();
