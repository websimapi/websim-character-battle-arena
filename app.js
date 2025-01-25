const room = new WebsimSocket();

const SPECIAL_SKILLS = {
  health: [
    { id: 'regeneration', name: 'Regeneration', description: 'Slowly regenerates health over time' },
    { id: 'iron_skin', name: 'Iron Skin', description: 'Reduces damage taken' },
    { id: 'vampiric', name: 'Vampiric Touch', description: 'Heals when dealing damage' },
    { id: 'custom', name: 'Custom Ability', description: 'Create your own ability' }
  ],
  strength: [
    { id: 'power_strike', name: 'Power Strike', description: 'Chance for critical hits' },
    { id: 'berserker', name: 'Berserker Rage', description: 'Stronger at low health' },
    { id: 'earthquake', name: 'Earthquake Slam', description: 'Area of effect damage' },
    { id: 'custom', name: 'Custom Ability', description: 'Create your own ability' }
  ],
  speed: [
    { id: 'quick_dash', name: 'Quick Dash', description: 'Can dodge attacks' },
    { id: 'lightning_reflexes', name: 'Lightning Reflexes', description: 'Chance to counter-attack' },
    { id: 'time_warp', name: 'Time Warp', description: 'Occasionally slows down time' },
    { id: 'custom', name: 'Custom Ability', description: 'Create your own ability' }
  ]
};

const COLOR_THEMES = {
  default: {
    name: 'Orange Flame',
    background: '#2a2a2a',
    border: '#ff6b4a',
    statBackground: 'rgba(255,107,74,0.1)',
    accent: '#ff6b4a',
    text: '#fff'
  },
  navy: {
    name: 'Navy Depths',
    background: '#1a2b3c',
    border: '#2a4b6b',
    statBackground: 'rgba(0,0,20,0.3)',
    accent: '#4b9cd3',
    text: '#e6f3ff'
  },
  crimson: {
    name: 'Crimson Dawn',
    background: '#2c1518',
    border: '#4a1f24',
    statBackground: 'rgba(40,0,0,0.3)',
    accent: '#cc2936',
    text: '#ffe6e8'
  },
  jungle: {
    name: 'Jungle Green',
    background: '#1b2819',
    border: '#2d4a23',
    statBackground: 'rgba(0,20,0,0.3)',
    accent: '#3e8914',
    text: '#e6ffe6'
  },
  light: {
    name: 'Light Mode',
    background: '#f5f5f5',
    border: '#ddd',
    statBackground: 'rgba(0,0,0,0.05)',
    accent: '#2196F3',
    text: '#333'
  },
  purple: {
    name: 'Royal Purple',
    background: '#2a1b3d',
    border: '#462b6c',
    statBackground: 'rgba(20,0,40,0.3)',
    accent: '#9c27b0',
    text: '#f3e5ff'
  },
  neon: {
    name: 'Neon Cyberpunk',
    background: '#0a0a0f',
    border: '#00ff9d',
    statBackground: 'rgba(0,255,157,0.1)',
    accent: '#00ff9d',
    text: '#e6fff6'
  },
  sunset: {
    name: 'Desert Sunset',
    background: '#2d1810',
    border: '#ff8c42',
    statBackground: 'rgba(255,140,66,0.1)',
    accent: '#ff8c42',
    text: '#fff5e6'
  },
  ice: {
    name: 'Arctic Ice',
    background: '#1a2030',
    border: '#7adbff',
    statBackground: 'rgba(122,219,255,0.1)',
    accent: '#7adbff',
    text: '#e6f9ff'
  },
  volcanic: {
    name: 'Volcanic',
    background: '#1a0f0f',
    border: '#ff3d00',
    statBackground: 'rgba(255,61,0,0.1)',
    accent: '#ff3d00',
    text: '#ffe6e6'
  },
  emerald: {
    name: 'Emerald Dream',
    background: '#0f1a15',
    border: '#00e676',
    statBackground: 'rgba(0,230,118,0.1)',
    accent: '#00e676',
    text: '#e6fff0'
  },
  galaxy: {
    name: 'Galaxy Purple',
    background: '#13111a',
    border: '#b388ff',
    statBackground: 'rgba(179,136,255,0.1)',
    accent: '#b388ff',
    text: '#f5e6ff'
  }
};

function LoadingOverlay({ message }) {
  return (
    <div className="loading-overlay">
      <div className="loading-spinner"></div>
      <p>{message}</p>
    </div>
  );
}

function DismissLoadingOverlay({ message }) {
  return (
    <div className="dismiss-loading-overlay">
      <div className="dismiss-loading-spinner"></div>
      <p>{message}</p>
    </div>
  );
}

function WelcomePopup({ onClose }) {
  return (
    <div className="welcome-overlay">
      <div className="welcome-popup">
        <h2>Welcome to Character Battle Arena!</h2>
        <div className="follow-suggestion">
          <img 
            src="https://images.websim.ai/avatar/sarge_slaughter" 
            alt="Sarge Slaughter" 
            className="follow-avatar"
          />
          <p>Follow @sarge_slaughter to be a character in the game!</p>
        </div>
        <div className="welcome-buttons">
          <a 
            href="https://websim.ai/@sarge_slaughter" 
            target="_blank" 
            rel="noopener noreferrer"
            className="follow-button"
          >
            Yeah, Awesome!
          </a>
          <button onClick={onClose} className="no-thanks">No thanks</button>
        </div>
      </div>
    </div>
  );
}

function StatBar({ value, max = 100, accentColor }) {
  return (
    <div className="stat-bar">
      <div className="stat-fill" style={{ width: `${(value / max) * 100}%`, backgroundColor: accentColor }}></div>
    </div>
  );
}

function StatSlider({ name, value, onChange }) {
  return (
    <div className="stat-container">
      <div className="stat-label">
        <span>{name}</span>
        <span className="stat-value">{value}</span>
      </div>
      <input
        type="range"
        min="1"
        max="100"
        value={value}
        onChange={onChange}
      />
    </div>
  );
}

function App() {
  const [characters, setCharacters] = React.useState([]);
  const [selectedCharacters, setSelectedCharacters] = React.useState([null, null]);
  const [battleLog, setBattleLog] = React.useState("");
  const [activeTab, setActiveTab] = React.useState('view');
  const [userError, setUserError] = React.useState('');
  const [isLoading, setIsLoading] = React.useState(false);
  const [loadingMessage, setLoadingMessage] = React.useState('');
  const [battleWinner, setBattleWinner] = React.useState(null);
  const [showWinner, setShowWinner] = React.useState(false);
  const [showWelcome, setShowWelcome] = React.useState(true);
  const [violenceLevel, setViolenceLevel] = React.useState('tame');

  const [stats, setStats] = React.useState({
    health: 50,
    strength: 50,
    speed: 50,
    theme: 'default'
  });

  const [selectedSkills, setSelectedSkills] = React.useState({
    health: '',
    strength: '',
    speed: ''
  });

  const [customAbilities, setCustomAbilities] = React.useState({
    health: { name: '', description: '' },
    strength: { name: '', description: '' },
    speed: { name: '', description: '' }
  });

  const [creationMethod, setCreationMethod] = React.useState('username');

  const [battleLocation, setBattleLocation] = React.useState('');

  const [followers, setFollowers] = React.useState([]);
  const [loadingFollowers, setLoadingFollowers] = React.useState(false);

  const [dismissedFollowers, setDismissedFollowers] = React.useState([]);

  const [dismissingFollower, setDismissingFollower] = React.useState(null);

  const [customTheme, setCustomTheme] = React.useState('');
  const [generatingTheme, setGeneratingTheme] = React.useState(false);

  React.useEffect(() => {
    room.collection('character').subscribe((chars) => {
      setCharacters(chars || []); 
    });

    room.collection('dismissed_follower').subscribe((dismissed) => {
      setDismissedFollowers((dismissed || []).map(d => d.follower_id));
    });
  }, []);

  React.useEffect(() => {
    if (room.party?.client?.username === 'sarge_slaughter') {
      loadFollowers();
    }
  }, [room.party?.client?.username, dismissedFollowers]);

  const isAdmin = room.party?.client?.username === 'sarge_slaughter';

  const loadFollowers = async () => {
    setLoadingFollowers(true);
    try {
      const response = await fetch('/api/v1/users/sarge_slaughter/followers?first=100');
      const data = await response.json();
      let followersList = data.followers.data.map(f => f.follow.user);
      
      const existingCharacterUsernames = (characters || []).map(c => c.username?.toLowerCase());
      
      let followersWithoutCharacters = followersList.filter(
        f => f?.username && 
        !existingCharacterUsernames.includes(f.username.toLowerCase()) &&
        !dismissedFollowers.includes(f.id)
      );
      
      setFollowers(followersWithoutCharacters);
      
      let nextCursor = data.followers.meta.end_cursor;
      while (nextCursor) {
        const nextResponse = await fetch(`/api/v1/users/sarge_slaughter/followers?first=100&after=${nextCursor}`);
        const nextData = await nextResponse.json();
        const nextFollowers = nextData.followers.data.map(f => f.follow.user);
        
        const nextFollowersFiltered = nextFollowers.filter(
          f => f?.username && 
          !existingCharacterUsernames.includes(f.username.toLowerCase()) &&
          !dismissedFollowers.includes(f.id)
        );
        
        setFollowers(prev => [...prev, ...nextFollowersFiltered]);
        
        nextCursor = nextData.followers.meta.has_next_page ? nextData.followers.meta.end_cursor : null;
      }
    } catch (error) {
      console.error('Error loading followers:', error);
    }
    setLoadingFollowers(false);
  };

  const createCharacter = async (event) => {
    event.preventDefault();
    const formData = new FormData(event.target);
    
    let characterData = {
      description: formData.get('description'),
      health: stats.health,
      strength: stats.strength,
      speed: stats.speed,
      theme: stats.theme,
      skills: selectedSkills
    };

    try {
      setIsLoading(true);

      if (creationMethod === 'username') {
        const username = formData.get('username');
        setLoadingMessage('Validating user...');

        const response = await fetch(`/api/v1/users/${username}`);
        const userData = await response.json();

        if (!userData.user) {
          setUserError('User not found on Websim');
          setIsLoading(false);
          return;
        }

        characterData = {
          ...characterData,
          username: userData.user.username,
          name: userData.user.username,
          avatarUrl: userData.user.avatar_url || `https://images.websim.ai/avatar/${userData.user.username}`,
          profileLink: `https://websim.ai/@${userData.user.username}`
        };
      } else {
        characterData = {
          ...characterData,
          username: room.party.client.username, 
          name: formData.get('customName'),
          avatarUrl: formData.get('customImage'),
          profileLink: `https://websim.ai/@${room.party.client.username}`
        };
      }

      const customSkillsData = {};
      for (const stat in selectedSkills) {
        if (selectedSkills[stat] === 'custom') {
          customSkillsData[stat] = customAbilities[stat];
        }
      }
      characterData.customSkills = customSkillsData;

      setLoadingMessage('Creating character...');
      await room.collection('character').create(characterData);

      event.target.reset();
      setUserError('');
      setStats({ health: 50, strength: 50, speed: 50, theme: 'default' });
      setSelectedSkills({ health: '', strength: '', speed: '' });
      setCustomAbilities({
        health: { name: '', description: '' },
        strength: { name: '', description: '' },
        speed: { name: '', description: '' }
      });
      setCreationMethod('username');
      setActiveTab('view'); 
    } catch (error) {
      setUserError('Error creating character');
      console.error('Error:', error);
    } finally {
      setIsLoading(false); 
      setLoadingMessage(''); 
    }
  };

  const handleUsernameChange = (event) => {
    const nameInput = event.target.form.querySelector('input[name="name"]');
    nameInput.value = event.target.value;
  };

  const simulateBattle = async () => {
    if (!selectedCharacters[0] || !selectedCharacters[1]) {
      alert("Please select two characters!");
      return;
    }

    if (!battleLocation.trim()) {
      alert("Please enter a battle location!");
      return;
    }

    setShowWinner(false);
    setBattleWinner(null);

    const char1 = characters.find(c => c.id === selectedCharacters[0]);
    const char2 = characters.find(c => c.id === selectedCharacters[1]);

    try {
      setIsLoading(true);
      setLoadingMessage('Generating epic battle...');
      setBattleLog('');

      const violenceInstructions = {
        tame: "Keep the battle family-friendly with minimal violence. Focus on strategy and skill rather than physical damage.",
        rough: "Include moderate combat with some dramatic impacts and injuries, but keep it tasteful.",
        brutal: "Create an intense battle with hard hits and some blood, but avoid excessive gore or graphic details."
      };

      const response = await fetch('/api/ai_completion', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          prompt: `Create an epic, cinematic battle narrative between these two characters taking place in ${battleLocation}. ${violenceInstructions[violenceLevel]}
          Consider their stats and special abilities while telling a compelling story with dramatic moments and character-driven action.
          Include vivid details about how the location affects and influences the battle.
          Note: The characters' color themes are purely cosmetic and have no impact on the battle or abilities.

          Format the response as a rich narrative with clear sections and a dramatic conclusion.

          interface Response {
            battleLog: string;
            winner: string;
          }

          <example>
          {
            "battleLog": "The arena of ${battleLocation} fell silent as [Character1] and [Character2] faced each other...\n\nWith lightning grace, [Character1] initiated the first strike...\n\nIn a stunning display of strength, [Character2] countered...\n\nThe crowd gasped as the final blow landed...",
            "winner": "Character1"
          }
          </example>`,
          data: {
            character1: char1,
            character2: char2,
            violenceLevel: violenceLevel,
            location: battleLocation
          }
        }),
      });

      const result = await response.json();
      setBattleLog(result.battleLog);
      setBattleWinner(result.winner);
    } catch (error) {
      console.error('Error simulating battle:', error);
      setBattleLog("Error occurred during battle simulation");
    } finally {
      setIsLoading(false);
    }
  };

  const dismissFollower = async (followerId, username) => {
    try {
      setDismissingFollower(username);
      await room.collection('dismissed_follower').create({
        follower_id: followerId,
        dismissed_by: room.party.client.username,
        dismissed_at: new Date().toISOString()
      });
      setDismissedFollowers(prev => [...prev, followerId]);
      
      // Add small delay to ensure the animation is visible
      await new Promise(resolve => setTimeout(resolve, 800));
      
    } catch (error) {
      console.error('Error dismissing follower:', error);
    } finally {
      setDismissingFollower(null);
    }
  };

  const generateAITheme = async (themePrompt) => {
    if (!themePrompt.trim()) return;
    
    setGeneratingTheme(true);
    try {
      const response = await fetch('/api/ai_completion', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          prompt: `Generate a color theme for "${themePrompt}". Create a cohesive set of colors that match this theme.
          
          <format>
          Return a JSON object with color values in hex format (#RRGGBB) or rgba().
          The colors should work well together and create a distinctive theme.
          
          interface ThemeColors {
            background: string;  // Dark background color
            border: string;      // Border color
            statBackground: string; // Semi-transparent background for stats
            accent: string;      // Main accent color
            text: string;        // Text color that contrasts with background
          }
          </format>
          
          <example>
          {
            "background": "#1a0f0f",
            "border": "#ff3d00",
            "statBackground": "rgba(255,61,0,0.1)",
            "accent": "#ff3d00",
            "text": "#ffe6e6"
          }
          </example>`,
          data: themePrompt
        })
      });

      const colors = await response.json();
      
      // Add the AI-generated theme to the COLOR_THEMES object
      COLOR_THEMES['ai_generated'] = {
        name: `AI: ${themePrompt}`,
        ...colors
      };
      
      // Set the theme to the new AI-generated one
      setStats(prev => ({
        ...prev,
        theme: 'ai_generated'
      }));
      
    } catch (error) {
      console.error('Error generating theme:', error);
    } finally {
      setGeneratingTheme(false);
    }
  };

  return (
    <div>
      {showWelcome && <WelcomePopup onClose={() => setShowWelcome(false)} />}
      {isLoading && <LoadingOverlay message={loadingMessage} />}
      {dismissingFollower && (
        <DismissLoadingOverlay 
          message={`Removing @${dismissingFollower} from followers list...`} 
        />
      )}
      
      <h1>Character Battle Arena</h1>
      
      <div className="tab-buttons">
        <button 
          className={activeTab === 'view' ? 'active' : ''} 
          onClick={() => setActiveTab('view')}>
          View Characters
        </button>
        <button 
          className={activeTab === 'fight' ? 'active' : ''} 
          onClick={() => setActiveTab('fight')}>
          Fight!
        </button>
        <button 
          className={activeTab === 'followers' ? 'active' : ''} 
          onClick={() => setActiveTab('followers')}>
          Followers
        </button>
        {isAdmin && (
          <button 
            className={activeTab === 'create' ? 'active' : ''} 
            onClick={() => setActiveTab('create')}>
            Create Character
          </button>
        )}
      </div>

      {activeTab === 'followers' && (
        <div className="followers-list">
          {loadingFollowers ? (
            <div className="loading-message">Loading followers...</div>
          ) : (followers || []).length > 0 ? (
            <div className="follower-grid">
              {followers.map(follower => follower && (
                <div key={follower.id} className="follower-card">
                  <button 
                    className="dismiss-follower" 
                    onClick={() => dismissFollower(follower.id, follower.username)}
                    title="Dismiss follower"
                  >
                    ×
                  </button>
                  <div className="follower-info">
                    <img 
                      src={follower.avatar_url || `https://images.websim.ai/avatar/${follower.username}`}
                      alt={follower.username} 
                      className="follower-avatar"
                    />
                    <h3>@{follower.username}</h3>
                  </div>
                  {isAdmin && (
                    <button 
                      onClick={() => {
                        setActiveTab('create');
                        setTimeout(() => {
                          const usernameInput = document.querySelector('input[name="username"]');
                          if (usernameInput) {
                            usernameInput.value = follower.username;
                            const event = new Event('change', { bubbles: true });
                            usernameInput.dispatchEvent(event);
                          }
                        }, 0);
                      }}
                      className="create-character-btn"
                    >
                      Create Character
                    </button>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="no-followers-message">
              All followers already have characters!
            </div>
          )}
        </div>
      )}

      {activeTab === 'create' && isAdmin && (
        <div className="create-form">
          <h2>Create New Character</h2>
          <form onSubmit={createCharacter}>
            <div className="creation-method">
              <label>
                <input
                  type="radio"
                  name="creationMethod"
                  value="username"
                  checked={creationMethod === 'username'}
                  onChange={(e) => setCreationMethod(e.target.value)}
                />
                Use Websim Username
              </label>
              <label>
                <input
                  type="radio"
                  name="creationMethod"
                  value="custom"
                  checked={creationMethod === 'custom'}
                  onChange={(e) => setCreationMethod(e.target.value)}
                />
                Custom Character
              </label>
            </div>

            {creationMethod === 'username' ? (
              <input 
                name="username" 
                placeholder="Websim Username" 
                onChange={handleUsernameChange}
                required 
              />
            ) : (
              <>
                <input 
                  name="customName" 
                  placeholder="Character Name" 
                  required 
                />
                <input 
                  name="customImage" 
                  placeholder="Character Image URL" 
                  required 
                />
              </>
            )}

            {userError && <div className="error">{userError}</div>}
            <input name="name" type="hidden" />
            <textarea name="description" placeholder="Character Description" required />
            
            <div className="theme-selection">
              <select
                className="theme-select"
                value={stats.theme}
                onChange={(e) => setStats({ ...stats, theme: e.target.value })}
              >
                {Object.entries(COLOR_THEMES).map(([id, theme]) => (
                  <option key={id} value={id}>{theme.name}</option>
                ))}
              </select>
              
              <div className="ai-theme-generator">
                <input
                  type="text"
                  placeholder="Enter theme description for AI generation..."
                  value={customTheme}
                  onChange={(e) => setCustomTheme(e.target.value)}
                />
                <button 
                  onClick={() => generateAITheme(customTheme)}
                  disabled={generatingTheme}
                  className="generate-theme-btn"
                >
                  {generatingTheme ? 'Generating...' : 'Generate Theme'}
                </button>
              </div>
            </div>

            <StatSlider
              name="Health"
              value={stats.health}
              onChange={(e) => setStats({ ...stats, health: e.target.value })}
            />
            <select
              className="skill-select"
              value={selectedSkills.health}
              onChange={(e) => setSelectedSkills({ ...selectedSkills, health: e.target.value })}
            >
              <option value="">Select Health Skill...</option>
              {SPECIAL_SKILLS.health.map(skill => (
                <option key={skill.id} value={skill.id}>{skill.name} - {skill.description}</option>
              ))}
            </select>
            {selectedSkills.health === 'custom' && (
              <div>
                <input
                  placeholder="Custom Ability Name"
                  value={customAbilities.health.name}
                  onChange={(e) => setCustomAbilities({
                    ...customAbilities,
                    health: { ...customAbilities.health, name: e.target.value }
                  })}
                />
                <input
                  placeholder="Custom Ability Description"
                  value={customAbilities.health.description}
                  onChange={(e) => setCustomAbilities({
                    ...customAbilities,
                    health: { ...customAbilities.health, description: e.target.value }
                  })}
                />
              </div>
            )}

            <StatSlider
              name="Strength"
              value={stats.strength}
              onChange={(e) => setStats({ ...stats, strength: e.target.value })}
            />
            <select
              className="skill-select"
              value={selectedSkills.strength}
              onChange={(e) => setSelectedSkills({ ...selectedSkills, strength: e.target.value })}
            >
              <option value="">Select Strength Skill...</option>
              {SPECIAL_SKILLS.strength.map(skill => (
                <option key={skill.id} value={skill.id}>{skill.name} - {skill.description}</option>
              ))}
            </select>
            {selectedSkills.strength === 'custom' && (
              <div>
                <input
                  placeholder="Custom Ability Name"
                  value={customAbilities.strength.name}
                  onChange={(e) => setCustomAbilities({
                    ...customAbilities,
                    strength: { ...customAbilities.strength, name: e.target.value }
                  })}
                />
                <input
                  placeholder="Custom Ability Description"
                  value={customAbilities.strength.description}
                  onChange={(e) => setCustomAbilities({
                    ...customAbilities,
                    strength: { ...customAbilities.strength, description: e.target.value }
                  })}
                />
              </div>
            )}

            <StatSlider
              name="Speed"
              value={stats.speed}
              onChange={(e) => setStats({ ...stats, speed: e.target.value })}
            />
            <select
              className="skill-select"
              value={selectedSkills.speed}
              onChange={(e) => setSelectedSkills({ ...selectedSkills, speed: e.target.value })}
            >
              <option value="">Select Speed Skill...</option>
              {SPECIAL_SKILLS.speed.map(skill => (
                <option key={skill.id} value={skill.id}>{skill.name} - {skill.description}</option>
              ))}
            </select>
            {selectedSkills.speed === 'custom' && (
              <div>
                <input
                  placeholder="Custom Ability Name"
                  value={customAbilities.speed.name}
                  onChange={(e) => setCustomAbilities({
                    ...customAbilities,
                    speed: { ...customAbilities.speed, name: e.target.value }
                  })}
                />
                <input
                  placeholder="Custom Ability Description"
                  value={customAbilities.speed.description}
                  onChange={(e) => setCustomAbilities({
                    ...customAbilities,
                    speed: { ...customAbilities.speed, description: e.target.value }
                  })}
                />
              </div>
            )}

            <button type="submit ">Create Character</button>
          </form>
        </div>
      )}

      {activeTab === 'view' && (
        <div className="character-grid">
          {characters.map(char => (
            <div 
              key={char.id} 
              className="character-card"
              style={{
                background: COLOR_THEMES[char.theme || 'default'].background,
                borderColor: COLOR_THEMES[char.theme || 'default'].border,
                color: COLOR_THEMES[char.theme || 'default'].text
              }}
            >
              <div className="character-header">
                <a 
                  href={char.profileLink} 
                  target="_blank" 
                  rel="noopener noreferrer"
                >
                  <img src={char.avatarUrl} alt={char.username} className="character-avatar clickable" />
                </a>
                <div>
                  <a 
                    href={char.profileLink} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="character-name-link"
                    style={{ color: COLOR_THEMES[char.theme || 'default'].text }}
                  >
                    <h3>{char.name}</h3>
                  </a>
                  <p className="character-username">@{char.username}</p>
                </div>
              </div>
              <p>{char.description}</p>
              <div 
                className="stats"
                style={{ background: COLOR_THEMES[char.theme || 'default'].statBackground }}
              >
                <p>Health: <StatBar value={char.health} accentColor={COLOR_THEMES[char.theme || 'default'].accent} /></p>
                <p>Strength: <StatBar value={char.strength} accentColor={COLOR_THEMES[char.theme || 'default'].accent} /></p>
                <p>Speed: <StatBar value={char.speed} accentColor={COLOR_THEMES[char.theme || 'default'].accent} /></p>
              </div>
              <div className="character-skills">
                {char.skills && Object.entries(char.skills).map(([stat, skillId]) => {
                  if (!skillId) return null;
                  if (skillId === 'custom') {
                    const customSkill = char.customSkills?.[stat];
                    return customSkill ? (
                      <span 
                        key={`${stat}-custom`} 
                        className="skill-tag" 
                        title={customSkill.description}
                        style={{ background: COLOR_THEMES[char.theme || 'default'].accent }}
                      >
                        {customSkill.name}
                      </span>
                    ) : null;
                  }
                  const skill = SPECIAL_SKILLS[stat].find(s => s.id === skillId);
                  return skill ? (
                    <span 
                      key={skill.id} 
                      className="skill-tag" 
                      title={skill.description}
                      style={{ background: COLOR_THEMES[char.theme || 'default'].accent }}
                    >
                      {skill.name}
                    </span>
                  ) : null;
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'fight' && (
        <div className="battle-area">
          <h2>Battle Arena</h2>
          <div className="battle-controls">
            <div className="character-select">
              <div>
                <h3>Fighter 1</h3>
                <select 
                  value={selectedCharacters[0] || ''} 
                  onChange={(e) => setSelectedCharacters([e.target.value, selectedCharacters[1]])}
                >
                  <option value="">Select character...</option>
                  {characters.map(char => (
                    <option key={char.id} value={char.id}>
                      {char.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <h3>Fighter 2</h3>
                <select 
                  value={selectedCharacters[1] || ''} 
                  onChange={(e) => setSelectedCharacters([selectedCharacters[0], e.target.value])}
                >
                  <option value="">Select character...</option>
                  {characters.map(char => (
                    <option key={char.id} value={char.id}>
                      {char.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="battle-settings">
              <div className="violence-select">
                <h3>Violence Level</h3>
                <select
                  value={violenceLevel}
                  onChange={(e) => setViolenceLevel(e.target.value)}
                >
                  <option value="tame">Tame - Family Friendly</option>
                  <option value="rough">Rough - Moderate Combat</option>
                  <option value="brutal">Brutal - Intense Action</option>
                </select>
              </div>
              <div className="location-select">
                <h3>Battle Location</h3>
                <input
                  type="text"
                  value={battleLocation}
                  onChange={(e) => setBattleLocation(e.target.value)}
                  placeholder="Enter battle location (e.g., Ancient Colosseum, Volcano Summit, etc.)"
                />
              </div>
            </div>
          </div>
          
          <button onClick={simulateBattle}>Start Battle!</button>
          
          {battleLog && (
            <div className="battle-results">
              <div className="battle-log">
                {battleLog}
              </div>
              {battleWinner && !showWinner && (
                <button 
                  className="reveal-winner-btn"
                  onClick={() => setShowWinner(true)}
                >
                  Reveal Winner
                </button>
              )}
              {showWinner && battleWinner && (
                <div className="winner-announcement">
                  The winner is: @{battleWinner} 
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

ReactDOM.render(<App />, document.getElementById('root'));