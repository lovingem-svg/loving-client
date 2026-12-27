// The new official website. Empty: it isn't open yet, and nobody is sent anywhere.
// Filled in only when the owner has bought the domain and said yes, for example 'https://example.com'.
(function () {
  var NEW_SITE = '';
  if (!/^https:\/\/[a-z0-9.-]+$/.test(NEW_SITE)) return;
  var page = location.pathname.split('/').pop();
  location.replace(NEW_SITE + '/' + (page === 'support.html' ? page : '') + location.hash);
})();
