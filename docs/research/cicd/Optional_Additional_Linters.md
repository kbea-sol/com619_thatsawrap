##### **Additional Linters**



###### Backend



* Ruff - python specific linter. Catches unused imports, outdated syntax etc. 

  * pip install
* mypy - checks variable types. Confirms that functions return and receive the expected types and values

  * pip install
* Bandit - analyses python for common security problems

  * pip install
  * significant overlap with SonarQube



###### Frontend



* ESLint - checks JavaScript for likely bugs, unused variables etc.

  * npm install
  * overlaps with SonarQube but runs locally
  * quicker feedback than SonarQube
* StyleLint - CSS validation

  * npm install
  * error detection
  * invalid syntax checks
  * some overlap with SonarQube, StyleLint goes over and above SonarQube
* HTMLHint - linter for HTML

  * Overlaps with SonarQube
  * SonarQube does some accessibility checking



###### SQL



* SQLFluff - checks SQL formatting, naming conventions, statement structure etc.

  * pip install
  * supports Microsoft SQL Server Express
  * parses and lints locally - doesn't verify with database
  * SonarQube does analyse T-SQL

