import Head from '@docusaurus/Head';
import Layout from '@theme/Layout';

export default function StorageDefender() {
  return (
    <Layout title="Cluster operations with IBM Storage Defender Data Protect" description="Plan a four-node cluster, test its network, simulate a node addition and decide when an upgrade can proceed. Eight hands-on browser labs use fictional infrastructure.">
      <Head>
        <title>Storage Defender cluster operations | Skunkworks Academy</title>
        <meta property="og:title" content="Storage Defender cluster operations | Skunkworks Academy" />
        <meta name="robots" content="noindex,follow" />
      </Head>
      <main className="pageShell" id="main-content">
        <section className="hero">
          <div className="heroCopy">
            <p className="eyebrow">Skunkworks Academy · SKA-DP-101 · Foundation</p>
            <h1>Cluster operations with IBM Storage Defender Data Protect</h1>
            <p className="lead">Plan a four-node cluster, test its network, simulate a node addition and decide when an upgrade can proceed. Eight hands-on browser labs use fictional infrastructure.</p>
            <div className="actions">
              <a className="button" href="https://ibm.skunkworksacademy.com/storage-defender/">Open the course</a>
              <a href="https://www.skunkworksacademy.com/courses/storage-defender-cluster-operations">View catalogue entry</a>
            </div>
          </div>
          <div>
            <h2>Plan four hours of practice</h2>
            <p>Bring basic IPv4 and virtualisation knowledge. Use a JavaScript-enabled browser. All equipment and records are simulated.</p>
            <ol>
              <li>Choose a deployment and estimate capacity.</li>
              <li>Reserve addresses and resolve readiness failures.</li>
              <li>Create the cluster and investigate a recovery gap.</li>
              <li>Add a node and rehearse a controlled upgrade.</li>
            </ol>
            <p>Each lab has three knowledge checks. Save your practice record locally. This independent public pilot carries no IBM credit or badge.</p>
            <a href="https://www.skunkworksacademy.com/course-registration/?course=SKA-DP-101">Enquire about facilitated training</a>
          </div>
        </section>
      </main>
    </Layout>
  );
}
