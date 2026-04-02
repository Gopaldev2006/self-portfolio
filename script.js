// Mobile Navigation Toggle
const navToggle = document.getElementById('navToggle');
const navMenu = document.getElementById('navMenu');
const navLinks = document.querySelectorAll('.nav-link');

navToggle.addEventListener('click', () => {
    navMenu.classList.toggle('active');
});

// Close mobile menu when clicking on a link
navLinks.forEach(link => {
    link.addEventListener('click', () => {
        navMenu.classList.remove('active');
    });
});

// Navbar scroll effect
const navbar = document.getElementById('navbar');
let lastScroll = 0;

window.addEventListener('scroll', () => {
    const currentScroll = window.pageYOffset;
    
    if (currentScroll > 100) {
        navbar.style.boxShadow = '0 2px 10px rgba(0,0,0,0.1)';
    } else {
        navbar.style.boxShadow = '0 4px 6px -1px rgba(0, 0, 0, 0.1)';
    }
    
    lastScroll = currentScroll;
});

// Active nav link on scroll
const sections = document.querySelectorAll('section');

window.addEventListener('scroll', () => {
    let current = '';
    
    sections.forEach(section => {
        const sectionTop = section.offsetTop;
        const sectionHeight = section.clientHeight;
        
        if (pageYOffset >= sectionTop - 200) {
            current = section.getAttribute('id');
        }
    });
    
    navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href').slice(1) === current) {
            link.classList.add('active');
        }
    });
});

// Contact Form Handling
// =====================
// This handles the contact form submission
const contactForm = document.getElementById('contactForm');

contactForm.addEventListener('submit', (e) => {
    // Prevent default form submission (which would reload the page)
    e.preventDefault();
    
    // Get values from form fields
    const name = document.getElementById('name').value;
    const email = document.getElementById('email').value;
    const subject = document.getElementById('subject').value;
    const message = document.getElementById('message').value;
    
    // CURRENT BEHAVIOR (Demo Mode):
    // Shows an alert with the submitted information
    // This is just for demonstration purposes
    alert(`Thank you, ${name}! Your message has been received. I'll get back to you soon at ${email}.`);
    
    // TO MAKE IT FUNCTIONAL, YOU NEED TO:
    // 
    // Option 1: Use EmailJS (Free service, no backend needed)
    // - Sign up at emailjs.com
    // - Add their SDK: <script src="https://cdn.jsdelivr.net/npm/@emailjs/browser@3/dist/email.min.js"></script>
    // - Replace the alert with:
    //   emailjs.send('YOUR_SERVICE_ID', 'YOUR_TEMPLATE_ID', {
    //       from_name: name,
    //       from_email: email,
    //       subject: subject,
    //       message: message
    //   }).then(() => alert('Message sent!'));
    //
    // Option 2: Use Formspree (Free service)
    // - Sign up at formspree.io
    // - Change form action: <form action="https://formspree.io/f/YOUR_FORM_ID" method="POST">
    // - Remove this JavaScript handler
    //
    // Option 3: Build your own backend
    // - Create a Node.js/PHP/Python API endpoint
    // - Use fetch() to send data:
    //   fetch('/api/contact', {
    //       method: 'POST',
    //       headers: { 'Content-Type': 'application/json' },
    //       body: JSON.stringify({ name, email, subject, message })
    //   }).then(response => response.json())
    //     .then(data => alert('Message sent!'));
    
    // Reset form after submission
    contactForm.reset();
});

// Resume Download
const downloadResume = document.getElementById('downloadResume');

downloadResume.addEventListener('click', (e) => {
    e.preventDefault();
    alert('Resume download functionality will be implemented. Please add your resume PDF to the project and update the link.');
    // To implement: Create a resume.pdf file and update the href
    // downloadResume.href = 'path/to/your/resume.pdf';
    // downloadResume.download = 'Gopal_Agarwal_Resume.pdf';
});

// Smooth scroll for all anchor links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// Intersection Observer for fade-in animations
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -100px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, observerOptions);

// Observe all cards and sections
document.querySelectorAll('.project-card, .skill-category, .experience-card, .cert-card').forEach(el => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(20px)';
    el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
    observer.observe(el);
});

// Add loading animation
window.addEventListener('load', () => {
    document.body.style.opacity = '0';
    setTimeout(() => {
        document.body.style.transition = 'opacity 0.5s ease';
        document.body.style.opacity = '1';
    }, 100);
});
