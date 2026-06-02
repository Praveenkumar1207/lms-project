import {Avatar, Layout, Tag} from 'antd';
import {useSelector} from 'react-redux';

const getInitials = (name = '') => {
  const initials = name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0])
      .join('');

  return initials || 'U';
};

const headerClass = [
  'flex h-14 items-center justify-between border-b border-border',
  '!bg-surface px-5',
].join(' ');

function Navbar() {
  const user = useSelector((state) => state.auth.user);
  const title = user?.tenant?.name ?? 'Dashboard';
  const role = user?.role ?? 'Guest';

  return (
    <Layout.Header className={headerClass}>
      <div>
        <h1 className="m-0 text-base font-semibold text-text1">{title}</h1>
        <span className="text-xs text-text3">
          Learning operations workspace
        </span>
      </div>

      <div className="flex items-center gap-3">
        <Tag color="blue" className="m-0 font-mono uppercase">
          {role}
        </Tag>
        <Avatar className="bg-accent-light font-semibold text-accent">
          {getInitials(user?.name)}
        </Avatar>
      </div>
    </Layout.Header>
  );
}

export default Navbar;
