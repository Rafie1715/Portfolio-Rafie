try {
  const savedTheme = localStorage.getItem('theme');
  if (savedTheme !== 'light') document.documentElement.classList.add('dark');
} catch {
  document.documentElement.classList.add('dark');
}
