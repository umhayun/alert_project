
import 'tippy.js/dist/tippy.css';
import 'tippy.js/animations/scale.css';

type Props = {
  children: React.ReactNode;
};

export default async function RootLayout({ children }: Props) {
  return (
    <html lang="ko" suppressHydrationWarning>
      <body>
        <div >  
          {children}
        </div>
      </body>
    </html>
  );
}
