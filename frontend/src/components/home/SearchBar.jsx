import './searchbar.css';

const SearchBar = () => {
  return (
    <div className="search-bar-card">
      <div className="search-input-group icon-search">
        <input type="text" placeholder="Search hackathons..." aria-label="Search hackathons" />
      </div>
      
      <div className="search-select-group">
        <select defaultValue="" aria-label="Filter by category">
          <option value="" disabled>All Categories</option>
          <option value="web3">Web3 / Blockchain</option>
          <option value="ai">Artificial Intelligence</option>
          <option value="fintech">Fintech</option>
        </select>
      </div>

      <div className="search-select-group icon-date">
        <select defaultValue="" aria-label="Filter by date">
          <option value="" disabled>Any Date</option>
          <option value="upcoming">Upcoming Month</option>
          <option value="ongoing">Currently Running</option>
        </select>
      </div>

      <button className="btn-search" type="button">Search</button>
    </div>
  );
};

export default SearchBar;
