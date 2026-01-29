(function () {
  var header = document.querySelector('.dr-header');
  if (!header) return;

  var burger = header.querySelector('.dr-header-burger');
  var menu = header.querySelector('#dr-header-menu');
  if (!burger || !menu) return;

  burger.addEventListener('click', function () {
    var expanded = burger.getAttribute('aria-expanded') === 'true';
    burger.setAttribute('aria-expanded', expanded ? 'false' : 'true');
    header.classList.toggle('dr-header-menu-open', !expanded);
  });
})();
