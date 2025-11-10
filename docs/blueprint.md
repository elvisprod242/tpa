# **App Name**: GestionTransport

## Core Features:

- Authentication: Secure user authentication with role-based access control (admin). LocalStorage to persist user sessions.
- Dashboard: Display an overview of key metrics related to transport operations (KPI, Inractions...).
- Data Management: CRUD operations for all entities: users, partenaires, vehicules, conducteurs, rapports, procedures, invariants, objectifs, infractions, kpi, equipements, distances, temps_travail, temps_conduite, controle_cabine, planning_communication, communications, scp.
- Report Generation: Generate comprehensive reports based on the collected data.
- Infraction Analysis Tool: Use a generative AI tool to assist with identifying the root causes of infractions and recommend targeted training or other corrective measures based on patterns in the data. The analysis should take into consideration, among other items, invariant data.
- Theme Switcher: Implement a dark/light mode switch using LocalStorage to persist the user's preference.
- Responsive Layout: Ensure the application is fully responsive and works seamlessly on different screen sizes.

## Style Guidelines:

- Primary color: Deep blue (#1E3A8A) for a professional and reliable feel, reflecting the importance of logistics and management.
- Background color: Dark gray (#1F2937) for dark mode, very light gray (#F9FAFB) for light mode. Desaturated hue of the primary.
- Accent color: Teal (#34D399) for interactive elements and highlights, providing a contrast that is also modern and tech-oriented.
- Font pairing: 'Space Grotesk' (sans-serif) for headlines and 'Inter' (sans-serif) for body text to ensure readability and a modern aesthetic.
- Use a set of consistent and clear icons from a library like Font Awesome or Material Icons to represent different entities and actions.
- Employ a modular layout with clear sections for navigation, data display, and action buttons. Use cards and tables for structured data representation.
- Subtle transitions and animations to enhance user experience when navigating between sections or performing actions.