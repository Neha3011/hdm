import { Router } from 'express';
import { hbaseClient } from '../hbase/client.js';

export const clusterRouter = Router();

// Get cluster status
clusterRouter.get('/status', async (_req, res, next) => {
  try {
    const clusterInfo = await hbaseClient.getClusterInfo();
    
    res.json({
      data: clusterInfo
    });
  } catch (error) {
    next(error);
  }
});

// Get master info
clusterRouter.get('/master', async (_req, res, next) => {
  try {
    const clusterInfo = await hbaseClient.getClusterInfo();
    
    res.json({
      data: clusterInfo.master
    });
  } catch (error) {
    next(error);
  }
});

// Get region servers
clusterRouter.get('/region-servers', async (_req, res, next) => {
  try {
    const clusterInfo = await hbaseClient.getClusterInfo();
    
    res.json({
      data: clusterInfo.regionServers
    });
  } catch (error) {
    next(error);
  }
});
