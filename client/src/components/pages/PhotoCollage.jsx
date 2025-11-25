import './PhotoCollage.css';

const PhotoCollage = () => {
  // Base URL for backend images
  const baseURL = 'http://localhost:5000/images/collage';
  
  const collagePhotos = [
    {
      id: 1,
      url: `${baseURL}/mountain1.jpg`,
      alt: 'Mountain landscape',
      size: 'large'
    },
    {
      id: 2,
      url: `${baseURL}/beach1.jpg`,
      alt: 'Beach paradise',
      size: 'medium'
    },
    {
      id: 3,
      url: `${baseURL}/travelers1.jpg`,
      alt: 'Happy travelers',
      size: 'medium'
    },
    {
      id: 4,
      url: `${baseURL}/hiking1.jpg`,
      alt: 'Adventure hiking',
      size: 'large'
    },
    {
      id: 5,
      url: `${baseURL}/mountain2.jpg`,
      alt: 'Mountain peak',
      size: 'medium'
    },
    {
      id: 6,
      url: `${baseURL}/group1.jpg`,
      alt: 'Travel group',
      size: 'small'
    },
    {
      id: 7,
      url: `${baseURL}/city1.jpg`,
      alt: 'City skyline',
      size: 'small'
    },
    {
      id: 8,
      url: `${baseURL}/beach2.jpg`,
      alt: 'Tropical beach',
      size: 'large'
    },
    {
      id: 9,
      url: `${baseURL}/couple1.jpg`,
      alt: 'Happy couple traveling',
      size: 'medium'
    },
    {
      id: 10,
      url: `${baseURL}/waterfall1.jpg`,
      alt: 'Scenic waterfall',
      size: 'small'
    },
    {
      id: 11,
      url: `${baseURL}/friends1.jpg`,
      alt: 'Friends exploring',
      size: 'medium'
    },
    {
      id: 12,
      url: `${baseURL}/desert1.jpg`,
      alt: 'Desert adventure',
      size: 'small'
    }
  ];

  return (
    <div className="photo-collage">
      {collagePhotos.map((photo) => (
        <div 
          key={photo.id} 
          className={`collage-item collage-item-${photo.size}`}
          style={{ animationDelay: `${photo.id * 0.1}s` }}
        >
          <img src={photo.url} alt={photo.alt} loading="lazy" />
          <div className="collage-overlay"></div>
        </div>
      ))}
    </div>
  );
};

export default PhotoCollage;
