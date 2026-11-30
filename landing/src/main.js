import {mountArrival} from './arrival.js';
import './reset.css';
const logo='<svg viewBox="0 0 648 586" aria-hidden="true"><image href="/home/brand/dragonfly-logo-transparent.png" width="648" height="586"/></svg>';
mountArrival(document.querySelector('#app'),{logo,onFlight:()=>location.assign('/map/?flight=1'),onNetwork:()=>location.assign('/map/')});
