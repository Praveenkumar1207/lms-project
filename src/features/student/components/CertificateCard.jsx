import {Button, Tag} from 'antd';
import {
  CalendarOutlined,
  DownloadOutlined,
  SafetyCertificateOutlined,
} from '@ant-design/icons';

/**
 * CertificateCard — displays a single earned certificate
 * with course name, issue date, verification code, and
 * download / copy actions.
 *
 * @param {Object}   certificate  - Certificate document
 * @param {Function} onDownload   - Called when download is clicked
 */
function CertificateCard({certificate, onDownload}) {
  const issued = certificate.issuedAt ?
    new Date(certificate.issuedAt).toLocaleDateString(
        'en-US',
        {year: 'numeric', month: 'long', day: 'numeric'},
    ) :
    '—';


  return (
    <div
      className='cert-card'
      style={{
        background: 'var(--surface)',
        border: '1px solid var(--border)',
        borderRadius: 'var(--r)',
        padding: '24px',
        display: 'flex',
        flexDirection: 'column',
        gap: '16px',
        transition: 'all 0.25s ease',
        position: 'relative',
        overflow: 'hidden',
        height: '100%',
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.borderColor = 'var(--primary)';
        e.currentTarget.style.boxShadow =
          '0 4px 20px rgba(12, 222, 237, 0.08)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.borderColor = 'var(--border)';
        e.currentTarget.style.boxShadow = 'none';
      }}
    >
      {/* Accent stripe at top */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: '3px',
          background:
            'linear-gradient(90deg, var(--primary), var(--accent))',
        }}
      />

      {/* Icon + Course name */}
      <div
        style={{display: 'flex', alignItems: 'flex-start', gap: '12px'}}
      >
        <div
          style={{
            width: 40,
            height: 40,
            borderRadius: 'var(--r-sm)',
            background:
              'linear-gradient(135deg, var(--primary), var(--accent))',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <SafetyCertificateOutlined
            style={{fontSize: 20, color: '#09090b'}}
          />
        </div>

        <div style={{flex: 1, minWidth: 0}}>
          <h3
            style={{
              color: 'var(--text1)',
              margin: 0,
              fontSize: 15,
              fontWeight: 600,
              lineHeight: 1.3,
            }}
          >
            {certificate.courseName ?? 'Untitled Course'}
          </h3>
          <p
            style={{
              color: 'var(--text3)',
              margin: '4px 0 0',
              fontSize: 12,
            }}
          >
            {certificate.tenantName ?? ''}
          </p>
        </div>
      </div>

      {/* Certificate metadata */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: '8px',
          alignItems: 'center',
        }}
      >
        <Tag
          icon={<CalendarOutlined />}
          color='default'
          className='m-0'
        >
          {issued}
        </Tag>

        <Tag color='green' className='m-0 font-mono text-xs'>
          {certificate.certificateNumber ?? ''}
        </Tag>
      </div>


      {/* Actions */}
      <div
        style={{
          display: 'flex',
          gap: '8px',
          paddingTop: '4px',
          marginTop: 'auto',
        }}
      >
        <Button
          type='primary'
          icon={<DownloadOutlined />}
          block
          onClick={() => onDownload?.(certificate)}
        >
          Download PDF
        </Button>
      </div>
    </div>
  );
}

export default CertificateCard;
