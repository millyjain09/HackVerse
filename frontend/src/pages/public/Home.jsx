import Hero from '../../components/home/Hero';
import SearchBar from '../../components/home/SearchBar';
import FeaturedHackathons from '../../components/home/FeaturedHackathons';
import Stats from '../../components/home/Stats';
import ProcessTimeline from '../../components/home/ProcessTimeline';
import Benefits from '../../components/home/Benefits';

const Home = () => {
  return (
    <div
      className="homepage-wrapper"
      style={{
        minHeight: '100vh',
        padding: '20px clamp(14px, 4vw, 48px) 48px',
      }}
    >
      <div
        className="main-content-container"
        style={{
          maxWidth: '1480px',
          margin: '0 auto',
          display: 'flex',
          flexDirection: 'column',
          gap: '32px',
        }}
      >
        <Hero />
        <SearchBar />
        <FeaturedHackathons />
        <Stats />
        <ProcessTimeline />
        <Benefits />
      </div>
    </div>
  );
};

export default Home;
