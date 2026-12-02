
import React from 'react';

interface IconProps extends React.SVGProps<SVGSVGElement> {
  size?: number;
}

interface BankLogoProps extends IconProps {
  src: string;
  alt: string;
}

/**
 * Reusable SVG wrapper.
 * Original bank logo image is displayed inside an SVG.
 */
const BankLogo = ({
  size = 40,
  src,
  alt,
  ...props
}: BankLogoProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 100 100"
    fill="none"
    role="img"
    aria-label={alt}
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    <title>{alt}</title>
    <image
      href={src}
      x="5"
      y="5"
      width="90"
      height="90"
      preserveAspectRatio="xMidYMid meet"
    />
  </svg>
);

// Agrani Bank
export const AgraniLogo = (props: IconProps) => (
  <BankLogo
    src="https://bdbanks.org/logos/agrani-bank.png"
    alt="Agrani Bank PLC"
    {...props}
  />
);

// Bangladesh Krishi Bank
export const KrishiLogo = (props: IconProps) => (
  <BankLogo
    src="https://bdbanks.org/logos/krishi-bank.png"
    alt="Bangladesh Krishi Bank"
    {...props}
  />
);

// Janata Bank
export const JanataLogo = (props: IconProps) => (
  <BankLogo
    src="https://commons.wikimedia.org/wiki/Special:FilePath/Janata_Bank_Logo.svg"
    alt="Janata Bank PLC"
    {...props}
  />
);

// Pubali Bank
export const PubaliLogo = (props: IconProps) => (
  <BankLogo
    src="https://bdbanks.org/logos/pubali-bank.png"
    alt="Pubali Bank PLC"
    {...props}
  />
);

// Sonali Bank
export const SonaliLogo = (props: IconProps) => (
  <BankLogo
    src="https://bdbanks.org/logos/sonali-bank.png"
    alt="Sonali Bank PLC"
    {...props}
  />
);

// BRAC Bank
export const BracLogo = (props: IconProps) => (
  <BankLogo
    src="https://bdbanks.org/logos/bracbank.png"
    alt="BRAC Bank PLC"
    {...props}
  />
);

// Dutch-Bangla Bank
export const DbblLogo = (props: IconProps) => (
  <BankLogo
    src="https://bdbanks.org/logos/dbbl.png"
    alt="Dutch-Bangla Bank PLC"
    {...props}
  />
);

// City Bank
export const CityLogo = (props: IconProps) => (
  <BankLogo
    src="https://bdbanks.org/logos/city-bank.png"
    alt="City Bank PLC"
    {...props}
  />
);

// Islami Bank Bangladesh
export const IbblLogo = (props: IconProps) => (
  <BankLogo
    src="https://bdbanks.org/logos/ibbl.png"
    alt="Islami Bank Bangladesh PLC"
    {...props}
  />
);
