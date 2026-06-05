import {Button, Card, Result, Typography} from 'antd';
import {useDispatch, useSelector} from 'react-redux';
import {Navigate, useNavigate} from 'react-router-dom';

import {PUBLIC_ROUTES} from '../constants/routes';
import {ROLE_DASHBOARD_ROUTES} from '../constants/roles';
import {clearCredentials} from '../features/auth/authSlice';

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
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const {user} = useSelector((state) => state.auth);

  const handleBack = () => {
    if (user?.role) {
      const dashboardPath = ROLE_DASHBOARD_ROUTES[user.role];
      navigate(dashboardPath || PUBLIC_ROUTES.LOGIN, {replace: true});
    } else {
      navigate(PUBLIC_ROUTES.LOGIN, {replace: true});
    }
  };

  const handleSignOut = () => {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    dispatch(clearCredentials());
    navigate(PUBLIC_ROUTES.LOGIN, {replace: true});
  };

  return (
    <Card className="border-border bg-surface">
      <Result
        status="403"
        title="Unauthorized Access"
        subTitle="Your account is active, but this page is outside your role."
        extra={
          <div className="flex justify-center gap-4">
            <Button type="primary" onClick={handleBack}>
              Back to Dashboard
            </Button>
            <Button onClick={handleSignOut}>
              Sign Out / Switch Account
            </Button>
          </div>
        }
      />
    </Card>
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
