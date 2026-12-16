import styles from "../HomeFeatureCard/HomeFeatureCard.module.css";

export const HomeFeatureCard = ({ bgcolor, icon, title, content }) => {
  return (
    <div className={styles.featuresCnt}>
      <div className={styles.iconCnt}>
        <div className={styles.icon} style={{ backgroundColor: bgcolor }}>
          {icon}
        </div>
      </div>
      <div className={styles.content}>
        <h3>{title}</h3>
        <p>{content}</p>
      </div>
    </div>
  );
};
