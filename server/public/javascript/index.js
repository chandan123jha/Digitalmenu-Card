document.addEventListener('DOMContentLoaded', () => {
  const sidemenu = document.querySelectorAll('.nav-link');
  let defaultActiveItem = document.getElementById('dashboard');

  function removeActiveClass() {
    sidemenu.forEach(link => link.classList.remove('active'));
  }

  sidemenu.forEach(item => {
    item.addEventListener('click', () => {
      removeActiveClass();
      item.classList.add('active');

      // Save in local storage
      localStorage.setItem('activeNavItem', item.id);
    });
  });

  // Restore after reload
  const activeNavItem = localStorage.getItem('activeNavItem');
  if (activeNavItem) {
    const activeItem = document.getElementById(activeNavItem);
    if (activeItem) {
      activeItem.classList.add('active');
    }
  }
});
