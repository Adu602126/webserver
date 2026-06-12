import { useEffect, useRef } from 'react';

type ReelPost = {
    id: string;
    user: string;
    handle: string;
    caption: string;
    song: string;
    video: string;
    likes: string;
    comments: string;
};

const reels: ReelPost[] = [
    {
        id: 'reel-1',
        user: 'novus.media',
        handle: '@novusmedia',
        caption: 'Design system vibes • exact clone style',
        song: 'Original audio - Reel Clone',
        video: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4',
        likes: '2.4M',
        comments: '17.8K',
    },
    {
        id: 'reel-2',
        user: 'urban.film',
        handle: '@urbanfilm',
        caption: 'Swipe up for the next reel effect',
        song: 'Playback - sample audio',
        video: 'https://samplelib.com/lib/preview/mp4/sample-5s.mp4',
        likes: '980K',
        comments: '12.2K',
    },
    {
        id: 'reel-3',
        user: 'creative.studio',
        handle: '@creative.studio',
        caption: 'Vertical video feed and overlay UX',
        song: 'Fast clips',
        video: 'https://www.w3schools.com/html/mov_bbb.mp4',
        likes: '1.1M',
        comments: '9.4K',
    },
];

function App() {
    const videoRefs = useRef<HTMLVideoElement[]>([]);

    useEffect(() => {
        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    const video = entry.target as HTMLVideoElement;
                    if (entry.isIntersecting) {
                        video.play().catch(() => {
                            /* autoplay may be blocked in some browsers */
                        });
                    } else {
                        video.pause();
                    }
                });
            },
            {
                threshold: 0.75,
            },
        );

        videoRefs.current.forEach((video) => {
            if (video) observer.observe(video);
        });

        return () => {
            observer.disconnect();
        };
    }, []);

    return (
        <div className="app">
            <header className="top-bar">
                <div className="brand">Reels</div>
                <div className="header-actions">Explore · Following</div>
            </header>

            <main className="feed">
                {reels.map((reel, index) => (
                    <section className="reel-card" key={reel.id}>
                        <video
                            ref={(el) => {
                                if (el) videoRefs.current[index] = el;
                            }}
                            className="reel-video"
                            src={reel.video}
                            loop
                            muted
                            playsInline
                        />

                        <div className="overlay top-left">
                            <div className="profile-pill">
                                <span className="avatar">{reel.user.charAt(0).toUpperCase()}</span>
                                <div>
                                    <div className="user-name">{reel.user}</div>
                                    <div className="user-handle">{reel.handle}</div>
                                </div>
                            </div>
                        </div>

                        <div className="overlay bottom-left">
                            <p className="caption">{reel.caption}</p>
                            <p className="song">🎵 {reel.song}</p>
                        </div>

                        <div className="overlay right-panel">
                            <button className="icon-button">❤</button>
                            <span>{reel.likes}</span>
                            <button className="icon-button">💬</button>
                            <span>{reel.comments}</span>
                            <button className="icon-button">↗</button>
                            <button className="icon-button">⋯</button>
                        </div>
                    </section>
                ))}
            </main>
        </div>
    );
}

export default App;
