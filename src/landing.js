import {legacyViewerPath} from './entry-route.js';
const destination=legacyViewerPath(location.search,location.hash);
if(destination)location.replace(destination);
