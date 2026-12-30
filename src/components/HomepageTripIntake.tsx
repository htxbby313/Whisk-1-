import * as React from 'react';

interface HomepageTripIntakeProps {
  initialDestination?: string;
  onPlanDestination: (destination: string) => void;
  onOpenSample: () => void;
}

export const HomepageTripIntake: React.FC<HomepageTripIntakeProps> = ({
  initialDestination = '',
  onPlanDestination,
  onOpenSample,
}) => {
  const [destination, setDestination] = React.useState(initialDestination || '');

  React.useEffect(() => {
    if (initialDestination) setDestination(initialDestination);
  }, [initialDestination]);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextDestination = destination.trim();
    if (!nextDestination) return;
    onPlanDestination(nextDestination);
  };

  return (
    <div className="w-full">
      <form
        onSubmit={handleSubmit}
        className="hero-destination-bar"
        aria-labelledby="homepage-hero-heading"
      >
        <label htmlFor="homepage-destination" className="sr-only">
          Where to?
        </label>
        <input
          id="homepage-destination"
          name="destination"
          type="text"
          autoComplete="off"
          enterKeyHint="go"
          required
          value={destination}
          onChange={(event) => setDestination(event.target.value)}
          placeholder="Where to?"
          className="hero-destination-input"
        />
        <button type="submit" className="hero-destination-go vibrant-gradient">
          Go
        </button>
      </form>

      <a
        href="/preview/sydney"
        onClick={(event) => {
          if (!event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
            event.preventDefault();
            onOpenSample();
          }
        }}
        className="hero-sample-link"
      >
        see a free sample itinerary
      </a>
    </div>
  );
};
