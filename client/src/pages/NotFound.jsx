import { useNavigate } from 'react-router-dom';

const NotFound = () => {
  const navigate = useNavigate();

  return (
    <>
      {/* Inject keyframe into document head */}
      <style>{`
        @keyframes bob {
          0%,100% { transform: translateY(0);   }
          50%      { transform: translateY(-4px); }
        }
        .animate-bob {
          animation: bob 3s ease-in-out infinite;
        }
      `}</style>

      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center max-w-md px-6">

          {/* Giant 404 */}
          <div
            className="animate-bob select-none"
            style={{
              fontSize:   '8rem',
              fontWeight: 900,
              color:      '#e0e7ff',
              lineHeight: 1,
            }}
          >
            404
          </div>

          {/* Heading */}
          <h1 className="text-2xl font-bold text-gray-800 mt-4">
            Page not found
          </h1>

          {/* Description */}
          <p className="text-gray-500 mt-2 leading-relaxed">
            Oops! The page you're looking for doesn't exist or may have been moved.
            Let's get you back on track.
          </p>

          {/* Actions */}
          <div className="mt-8 flex gap-3 justify-center">
            <button
              className="btn-primary"
              onClick={() => navigate('/dashboard')}
            >
              Go to Dashboard
            </button>
            <button
              className="btn-secondary"
              onClick={() => navigate(-1)}
            >
              Go Back
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

export default NotFound;
