import React from 'react';
import {Button, Result} from 'antd';
import {useNavigate} from 'react-router-dom';

function UnauthorizedPage() {
  const navigate = useNavigate();

  return (
    <div className="flex h-screen w-full items-center justify-center bg-surface2 p-4">
      <Result
        status="403"
        title="403"
        subTitle="Sorry, you are not authorized to access this page."
        extra={
          <Button type="primary" onClick={() => navigate('/')}>
            Back Home
          </Button>
        }
      />
    </div>
  );
}

export default UnauthorizedPage;
