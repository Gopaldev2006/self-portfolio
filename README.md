# Gopal Agarwal - Portfolio Website

A modern, professional portfolio website showcasing AI & Machine Learning projects, full-stack development experience, and technical skills.

## Features

- **Responsive Design**: Fully responsive across all devices (mobile, tablet, desktop)
- **Modern UI**: Clean, minimalist design with smooth animations
- **Interactive Elements**: Hover effects, smooth scrolling, and fade-in animations
- **Sections**:
  - Hero section with social links
  - About section with education details
  - Experience timeline
  - Featured projects with tech stacks
  - Skills categorized by domain
  - Certifications showcase
  - Contact form with contact information

## Tech Stack

- HTML5
- CSS3 (Custom properties, Flexbox, Grid)
- Vanilla JavaScript
- Font Awesome Icons

## Setup Instructions

1. Clone or download this repository
2. Open `index.html` in your browser
3. No build process required - it's a static website!

## Customization

### Update Personal Information

Edit `index.html` to update:
- Name, email, phone number
- Social media links (GitHub, LinkedIn)
- Project details and links
- Experience information

### Add Resume Download

1. Add your resume PDF to the project folder
2. Update the download button in `script.js`:
   ```javascript
   downloadResume.href = 'path/to/your/resume.pdf';
   downloadResume.download = 'Gopal_Agarwal_Resume.pdf';
   ```

### Customize Colors

Edit CSS variables in `styles.css`:
```css
:root {
    --primary-color: #2563eb;
    --secondary-color: #1e40af;
    --accent-color: #3b82f6;
}
```

### Connect Contact Form

To make the contact form functional:
1. Set up a backend service (Node.js, PHP, etc.)
2. Or use a service like Formspree, EmailJS, or Netlify Forms
3. Update the form submission handler in `script.js`

## Deployment

### GitHub Pages
1. Push code to GitHub repository
2. Go to Settings > Pages
3. Select main branch and save

### Netlify
1. Drag and drop the folder to Netlify
2. Or connect your GitHub repository

### Vercel
1. Import your GitHub repository
2. Deploy with one click

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## License

Free to use for personal portfolio purposes.

## Contact

Gopal Agarwal
- Email: gplsinghaniya@gmail.com
- Phone: +91 8957231206
- Location: Greater Noida, India
