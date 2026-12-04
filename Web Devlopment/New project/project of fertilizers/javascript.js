// Simple form submission alert
document.getElementById('contactForm').addEventListener('submit', function(e) {
    e.preventDefault();
    alert('Thank you! Your message has been received. Our team will contact you soon.');
    this.reset();
});