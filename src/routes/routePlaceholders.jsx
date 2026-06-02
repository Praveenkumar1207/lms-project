import {Button, Card, Result, Typography} from 'antd';
import {useSelector} from 'react-redux';
import {Navigate, useNavigate} from 'react-router-dom';

import {PUBLIC_ROUTES} from '../constants/routes';
import {ROLE_DASHBOARD_ROUTES} from '../constants/roles';

function PlaceholderPage({eyebrow, title, description}) {
  return (
    <Card className="border-border bg-surface">
      <Typography.Text className="font-mono text-xs uppercase text-text3">
        {eyebrow}
      </Typography.Text>
      <Typography.Title level={4} className="mb-2 mt-2 text-text1">
        {title}
      </Typography.Title>
      <Typography.Paragraph className="m-0 max-w-2xl text-text2">
        {description}
      </Typography.Paragraph>
    </Card>
  );
}

function HomeRedirect() {
  const {user} = useSelector((state) => state.auth);
  const dashboardPath = ROLE_DASHBOARD_ROUTES[user?.role];

  return <Navigate to={dashboardPath ?? PUBLIC_ROUTES.LOGIN} replace />;
}

function UnauthorizedPage() {
  return (
    <PlaceholderPage
      eyebrow="403"
      title="You do not have permission"
      description="Your account is active, but this page is outside your role."
    />
  );
}

function NotFoundPage() {
  const navigate = useNavigate();

  return (
    <Card className="border-border bg-surface">
      <Result
        status="404"
        title="Page not found"
        subTitle="The page you opened does not exist in this LMS workspace."
        extra={
          <Button type="primary" onClick={() => navigate(PUBLIC_ROUTES.LOGIN)}>
            Back to login
          </Button>
        }
      />
    </Card>
  );
}

export {HomeRedirect, NotFoundPage, PlaceholderPage, UnauthorizedPage};
