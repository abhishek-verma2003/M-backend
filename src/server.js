import express from 'express';
import http from 'http';
import cors from 'cors';
import { startWSServer } from './ws/wsServer.js';
import mdcRoutes from './api/mdcRoutes.js';



const app = express();
app.use(cors());
app.use(express.json());

app.use('/api/mdc', mdcRoutes);

const server = http.createServer(app);
startWSServer(server);

server.listen(3000, () => {
  console.log('MDC Backend running on port 3000');
});
