// js/main.js - Shared utility functions

const API = '';  // relative base URL

// Auth helpers
function getToken() { return localStorage.getItem('userToken'); }
function getUser() { return JSON.parse(localStorage.getItem('userData') || 'null'); }
function getAdminToken() { return localStorage.getItem('adminToken'); }
function isLoggedIn() { return !!getToken(); }
function isAdmin() { return !!getAdminToken(); }

function logout() {
    localStorage.removeItem('userToken');
    localStorage.removeItem('userData');
    window.location.href = '/pages/login.html';
}
function adminLogout() {
    localStorage.removeItem('adminToken');
    localStorage.removeItem('adminData');
    window.location.href = '/pages/admin-login.html';
}

// API fetch wrapper
async function apiFetch(url, options = {}) {
    const token = getToken() || getAdminToken();
    const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
    if (token) headers['Authorization'] = `Bearer ${token}`;
    const res = await fetch(API + url, { ...options, headers });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Request failed');
    return data;
}

// Show alert
function showAlert(container, msg, type = 'error') {
    container.innerHTML = `<div class="alert alert-${type}">${msg}</div>`;
    setTimeout(() => { container.innerHTML = ''; }, 4000);
}

// Format date
function formatDate(d) {
    if (!d) return '-';
    return new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

// Format currency
function formatINR(amount) {
    return '₹' + Number(amount || 0).toLocaleString('en-IN');
}

// Status badge
function badge(status) {
    return `<span class="badge badge-${status}">${status}</span>`;
}

// Navbar scroll effect
window.addEventListener('scroll', () => {
    const nav = document.getElementById('navbar');
    if (nav) {
        nav.classList.toggle('scrolled', window.scrollY > 50);
    }
});

// Update nav based on auth
function updateNavAuth() {
    const navAuth = document.getElementById('navAuth');
    if (!navAuth) return;
    if (isLoggedIn()) {
        const user = getUser();
        navAuth.innerHTML = `
            <a href="/pages/my-bookings.html" class="btn-ghost">My Bookings</a>
            <span class="btn-ghost" style="color:var(--gold)">${user?.name || 'Guest'}</span>
            <button class="btn-primary" onclick="logout()">Logout</button>
        `;
    }
}

// Mobile menu
function toggleMenu() {
    const links = document.querySelector('.nav-links');
    const auth = document.querySelector('.nav-auth');
    if (links) links.style.display = links.style.display === 'flex' ? 'none' : 'flex';
}

// On load
document.addEventListener('DOMContentLoaded', updateNavAuth);
