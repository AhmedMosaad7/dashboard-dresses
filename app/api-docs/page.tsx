'use client';

import SwaggerUI from 'swagger-ui-react';
import 'swagger-ui-react/swagger-ui.css';
import { swaggerSpec } from '@/lib/config/swagger';

export default function ApiDocs() {
  return (
    <div className="swagger-container">
      <style jsx global>{`
        .swagger-container {
          min-height: 100vh;
          background: #fafafa;
        }
        
        .swagger-ui .topbar {
          display: none;
        }
        
        .swagger-ui .info {
          margin: 50px 0;
        }
        
        .swagger-ui .info .title {
          font-size: 36px;
          color: #3b4151;
        }
      `}</style>
      
      <SwaggerUI spec={swaggerSpec} />
    </div>
  );
}













