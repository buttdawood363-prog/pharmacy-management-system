import React from 'react';

function DashboardHome({ heading, text, stats, quick, support }) {
    return (
        <div className="home-grid">
            <div className="home-left">
                <div className="welcome-card">
                    <div className="welcome-text">
                        <h2>{heading}</h2>
                        <p>{text}</p>
                    </div>
                    <img src="/images/welcome-pharmacist.svg" alt="" />
                </div>

                <div className="home-stats">
                    {stats.map((stat) => (
                        <div className="home-stat" key={stat.label}>
                            <h4>{stat.label}</h4>
                            <h2>{stat.value}</h2>
                        </div>
                    ))}
                </div>
            </div>

            <div className="home-right">
                <div className="action-card">
                    <div className="action-head">
                        <h3>{quick.title}</h3>
                        {quick.onIconClick ? (
                            <button className="action-icon clickable" onClick={quick.onIconClick} title={quick.iconTitle}>
                                {quick.icon}
                            </button>
                        ) : (
                            <span className="action-icon">{quick.icon}</span>
                        )}
                    </div>
                    <button className="action-main" onClick={quick.onClick}>{quick.label}</button>
                </div>

                <div className="support-card">
                    <div className="action-head">
                        <h3>{support.title}</h3>
                        <span className="action-icon">{support.icon}</span>
                    </div>
                    <button className="support-main" onClick={support.onClick}>{support.label}</button>
                </div>
            </div>
        </div>
    );
}

export default DashboardHome;
