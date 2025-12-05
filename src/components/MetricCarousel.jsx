import { useState, useEffect, useRef } from 'react';
import { DotLottiePlayer } from '@dotlottie/react-player';
import '@dotlottie/react-player/dist/index.css';
import './MetricCarousel.css';

class Spring {
  constructor(initialValue = 0, stiffness = 170, damping = 26) {
    this.current = initialValue;
    this.target = initialValue;
    this.velocity = 0;
    this.stiffness = stiffness;
    this.damping = damping;
    this.lastTime = performance.now();
  }

  set(target) {
    this.target = target;
  }

  update() {
    const now = performance.now();
    const dt = Math.min((now - this.lastTime) / 1000, 0.1);
    this.lastTime = now;

    const force = this.stiffness * (this.target - this.current);
    const acceleration = force - this.damping * this.velocity;

    this.velocity += acceleration * dt;
    this.current += this.velocity * dt;

    if (Math.abs(this.velocity) < 0.01 && Math.abs(this.current - this.target) < 0.01) {
      this.current = this.target;
      this.velocity = 0;
    }

    return this.current;
  }
}

const AnimatedCounter = ({ value }) => {
  const places = [100000, 10000, 1000, 100, 10, 1];
  const springsRef = useRef(null);
  const [, setTick] = useState(0);

  useEffect(() => {
    springsRef.current = places.map(place => ({
      place,
      spring: new Spring(Math.floor(value / place))
    }));
  }, []);

  useEffect(() => {
    if (!springsRef.current) return;

    springsRef.current.forEach(({ spring, place }) => {
      spring.set(Math.floor(value / place));
    });

    const animate = () => {
      setTick(t => t + 1);
      requestAnimationFrame(animate);
    };

    const frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, [value]);

  const DigitColumn = ({ place }) => {
    const spring = springsRef.current?.find(s => s.place === place)?.spring;
    if (!spring) return null;

    const currentSpringValue = spring.update();
    const placeValue = currentSpringValue % 10;
    const shouldDisplay = value >= place || place === 1;

    if (!shouldDisplay) return null;

    return (
      <div className="digit-column">
        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => {
          let offset = (10 + num - placeValue) % 10;
          let y = offset * 28;
          if (offset > 5) {
            y -= 10 * 28;
          }

          return (
            <span
              key={num}
              className="digit-number"
              style={{ transform: `translateY(${y}px)` }}
            >
              {num}
            </span>
          );
        })}
      </div>
    );
  };

  return (
    <div className="counter-wrapper">
      {places.map(place => (
        <DigitColumn key={place} place={place} />
      ))}
    </div>
  );
};

const MetricCarousel = () => {
  const [metrics, setMetrics] = useState([
    {
      label: "Users Favorited",
      count: 132,
      lottieUrl: "https://lottie.host/dbb6f597-7231-40a1-9f57-9d31a32bf542/Jkbu8JdQOY.lottie"
    },
    {
      label: "Active Visitors",
      count: 345,
      lottieUrl: "https://lottie.host/52400f72-1fc4-4153-b620-55b628276000/xXcWHpnJW7.lottie"
    },
    {
      label: "Cart Total",
      count: 20,
      lottieUrl: "https://lottie.host/0a784b14-923f-4e79-ae64-ea3be4bbe397/80YOqQSyCE.lottie"
    }
  ]);

  const [activeIndex, setActiveIndex] = useState(0);
  const cartUpdateCounterRef = useRef(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveIndex(prev => (prev + 1) % metrics.length);
    }, 3000);

    return () => clearInterval(interval);
  }, [metrics.length]);

  useEffect(() => {
    const interval = setInterval(() => {
      cartUpdateCounterRef.current++;

      setMetrics(prev => prev.map((metric, i) => {
        if (i === 2 && cartUpdateCounterRef.current % 3 !== 0) {
          return metric;
        }

        const change = Math.floor(Math.random() * 11) - 5;
        const newCount = Math.max(0, metric.count + change);
        return { ...metric, count: newCount };
      }));
    }, 2000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="container">
      <div className="stack-wrapper">
        {metrics.map((metric, index) => (
          <div
            key={index}
            className={`metric-card ${index === activeIndex ? 'active' : ''} ${index !== activeIndex && index === (activeIndex - 1 + metrics.length) % metrics.length ? 'exit' : ''
              }`}
          >
            <div className="metric-content">
              <div className="icon-box">
                <DotLottiePlayer
                  src={metric.lottieUrl}
                  autoplay
                  loop
                  style={{ width: index === 0 ? '200px' : '150px', height: index === 0 ? '200px' : '150px' }}
                />
              </div>
              <div className="metric-info">
                <p>{metric.label}</p>
                <AnimatedCounter value={metric.count} />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default MetricCarousel;
