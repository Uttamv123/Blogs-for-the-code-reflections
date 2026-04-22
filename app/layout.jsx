import './globals.css';

export const metadata = {
  title: 'The Code Reflections',
  description: 'Practical AI and automation guides for Indian businesses.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link
          href="https://api.fontshare.com/v2/css?f[]=cabinet-grotesk@800,700,500,400&f[]=general-sans@400,500,600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body style={{ margin: 0, padding: 0, background: '#faf9f7', color: '#1a1a2e' }}>
        {children}
      </body>
    </html>
  );
}
