import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import '../src/styles/base/variables.css';
import '../src/styles/base/reset.css';
import '../src/styles/base/typography.css';
import '../src/styles/base/light-theme.css';
import './styles.css';
import {initTheme} from '../src/theme/initTheme';
import PreviewsApp from './App';

initTheme();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <PreviewsApp />
  </StrictMode>,
);
