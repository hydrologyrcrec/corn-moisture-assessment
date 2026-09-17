import Image from "next/image";
import Link from "next/link";

export default function UFComplianceFooter() {
  return (
    <footer className="uf-compliance-footer">
      <div className="uf-compliance-logos">
        <Link
          href="https://www.ufl.edu/"
          target="_blank"
          rel="noopener noreferrer"
          className="uf-compliance-logo-link uf-logo-link"
        >
          <Image
            src="/images/uf-logo.png"
            alt="University of Florida"
            width={1548}
            height={277}
            className="uf-compliance-logo uf-logo"
          />
        </Link>

        <Link
          href="https://ifas.ufl.edu/"
          target="_blank"
          rel="noopener noreferrer"
          className="uf-compliance-logo-link uf-ifas-logo-link"
        >
          <Image
            src="/images/uf-ifas-logo.png"
            alt="UF/IFAS - University of Florida"
            width={871}
            height={289}
            className="uf-compliance-logo uf-ifas-logo"
          />
        </Link>
      </div>

      <div className="uf-compliance-meta">
        <p>Last revised: September 17, 2026</p>

        <a href="mailto:hydrologyrcrecflorida@gmail.com">
          Contact Web Administrator
        </a>
      </div>
    </footer>
  );
}
