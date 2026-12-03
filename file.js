const projectLinks = document.querySelectorAll('[data-project]');
const menuButton = document.querySelector('[data-menu]');
const nav = document.querySelector('[data-nav]');
const year = document.querySelector('[data-year]');

year.textContent = new Date().getFullYear();

projectLinks.forEach((link) => {
	link.addEventListener('click', () => {
		projectLinks.forEach((item) => item.classList.remove('is-active'));
		link.classList.add('is-active');
	});
});

menuButton.addEventListener('click', () => {
	const isOpen = nav.classList.toggle('is-open');
	menuButton.setAttribute('aria-expanded', String(isOpen));
});

document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
	anchor.addEventListener('click', () => nav.classList.remove('is-open'));
});
