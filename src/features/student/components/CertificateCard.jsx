/* eslint-disable max-len */
import {Button} from 'antd';
import {DownloadOutlined, SafetyCertificateOutlined} from '@ant-design/icons';
import {useSelector} from 'react-redux';

// CertificateCard — displays a single earned certificate
function CertificateCard({certificate, onDownload}) {
  const {user} = useSelector((state) => state.auth);
  const studentName = certificate.studentName || user?.name || 'Student Name';
  const verificationCode = certificate.verificationCode || certificate.certificateNumber || 'LMS-XXXX-XXXX';

  return (
    <div className="flex flex-col gap-4 h-full">
      {/* Certificate Visual */}
      <div
        className="relative flex flex-col justify-between p-6 rounded-xl overflow-hidden"
        style={{
          background: '#0a0a0a',
          border: '1px solid rgba(249, 115, 22, 0.3)',
          boxShadow: '0 4px 30px rgba(249, 115, 22, 0.05)',
          minHeight: '280px',
        }}
      >
        {/* Subtle orange glow in background */}
        <div className="absolute top-0 left-0 w-full h-full bg-orange-500/5 blur-[100px] pointer-events-none" />

        {/* Top Section */}
        <div className="flex justify-between items-start relative z-10">
          <div>
            <div className="text-[#f97316] text-[10px] font-bold tracking-[0.15em] uppercase mb-1">
              Certificate of Merit
            </div>
            <div className="text-white text-base font-bold tracking-wide uppercase">
              Verified Credential
            </div>
          </div>
          <div className="flex items-center justify-center w-10 h-10">
            <SafetyCertificateOutlined className="text-white text-[28px]" />
          </div>
        </div>

        {/* Middle Section */}
        <div className="flex flex-col items-center justify-center text-center relative z-10 mt-10 mb-6">
          <div className="text-[#a1a1aa] text-[10px] font-semibold tracking-widest uppercase mb-2">
            This is successfully awarded to
          </div>
          <div className="text-white text-3xl font-semibold mb-3">
            {studentName}
          </div>
          <div className="h-px w-[90%] max-w-[280px] bg-[#27272a] mt-2 mb-4"></div>

          {certificate.courseName && (
            <div className="text-[#a1a1aa] text-[11px] font-medium tracking-wider mt-2 px-4">
               For completing: <span className="text-[#e4e4e7]">{certificate.courseName}</span>
            </div>
          )}
        </div>

        {/* Bottom Section */}
        <div className="flex justify-between items-end relative z-10 mt-auto">
          <div>
            <div className="text-[#a1a1aa] text-[9px] font-semibold tracking-widest uppercase mb-1">
              Verify Code
            </div>
            <div className="text-[#f97316] text-xs font-bold tracking-widest uppercase">
              {verificationCode}
            </div>
          </div>
          <div
            className="w-8 h-8 rounded-md bg-[#18181b] border border-[#27272a] flex flex-wrap gap-[2px] p-[5px] justify-center content-center opacity-80"
          >
            {/* Grid icon representation */}
            <div className="w-[6px] h-[6px] bg-white rounded-[1px]"></div>
            <div className="w-[6px] h-[6px] bg-white rounded-[1px]"></div>
            <div className="w-[6px] h-[6px] bg-white rounded-[1px] opacity-20"></div>
            <div className="w-[6px] h-[6px] bg-white rounded-[1px]"></div>
          </div>
        </div>
      </div>

      {/* Action Button */}
      <div className="mt-auto pt-1">
        <Button
          type='primary'
          icon={<DownloadOutlined />}
          block
          onClick={() => onDownload?.(certificate)}
          style={{
            background: '#f97316',
            borderColor: '#ea580c',
            color: 'white',
          }}
          className="hover:!bg-[#ea580c] hover:!border-[#c2410c] hover:!text-white"
        >
          Download PDF
        </Button>
      </div>
    </div>
  );
}

export default CertificateCard;
