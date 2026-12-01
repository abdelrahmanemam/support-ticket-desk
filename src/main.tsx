import React from 'react';
import ReactDOM from 'react-dom/client';
import {Provider} from 'react-redux';
import {store} from './app/store';
import {ThemeProvider} from './app/Theme';
import App from './App';
import './style.css';

ReactDOM.createRoot(document.getElementById('root')!).render(<React.StrictMode><Provider
    store={store}><ThemeProvider><App/></ThemeProvider></Provider></React.StrictMode>);
